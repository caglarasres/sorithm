from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.authentication import TokenAuthentication
from rest_framework.views import APIView
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate, login
from django.contrib.auth.models import User
from django.db.models import Q, Avg
from .models import Artist, Album, Track, UserProfile, Rating, Review, SavedAlbum, UserList
from .serializers import (
    ArtistSerializer, AlbumSerializer, TrackSerializer,
    UserSerializer, UserProfileSerializer, RatingSerializer,
    ReviewSerializer, SavedAlbumSerializer, UserListSerializer
)
from .spotify_service import SpotifyService


class RegisterView(APIView):
    """User registration endpoint"""
    permission_classes = [AllowAny]
    
    def post(self, request):
        username = request.data.get('username')
        email = request.data.get('email')
        password = request.data.get('password')
        
        if not all([username, email, password]):
            return Response(
                {'detail': 'Username, email, and password are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if User.objects.filter(username=username).exists():
            return Response(
                {'detail': 'Username already exists'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        if User.objects.filter(email=email).exists():
            return Response(
                {'detail': 'Email already exists'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            user = User.objects.create_user(
                username=username,
                email=email,
                password=password
            )
            # Create UserProfile automatically
            UserProfile.objects.get_or_create(user=user)
            
            # Create or get token
            token, created = Token.objects.get_or_create(user=user)
            
            # Create Django session
            login(request, user)
            
            return Response({
                'user': UserSerializer(user).data,
                'token': token.key
            }, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response(
                {'detail': str(e)},
                status=status.HTTP_400_BAD_REQUEST
            )


class LoginView(APIView):
    """User login endpoint"""
    permission_classes = [AllowAny]
    
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        
        if not all([username, password]):
            return Response(
                {'detail': 'Username and password are required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Use Django's authenticate function
        user = authenticate(request, username=username, password=password)
        
        if user is None:
            return Response(
                {'detail': 'Invalid credentials'},
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        # Create or get token
        token, created = Token.objects.get_or_create(user=user)
        
        # Create Django session
        login(request, user)
        
        return Response({
            'user': UserSerializer(user).data,
            'token': token.key
        }, status=status.HTTP_200_OK)


class ArtistViewSet(viewsets.ModelViewSet):
    queryset = Artist.objects.all()
    serializer_class = ArtistSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'genres']
    ordering_fields = ['popularity', 'followers']
    permission_classes = [AllowAny]
    
    @action(detail=True, methods=['get'], permission_classes=[AllowAny])
    def albums(self, request, pk=None):
        artist = self.get_object()
        albums = artist.albums.all()
        serializer = AlbumSerializer(albums, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'], permission_classes=[AllowAny])
    def trending(self, request):
        """Get trending artists from database or Spotify"""
        try:
            # First try to get from database
            artists = self.get_queryset().order_by('-popularity')[:20]
            if artists.exists():
                serializer = self.get_serializer(artists, many=True)
                return Response(serializer.data)
            
            # Fallback to Spotify (but don't block request)
            try:
                spotify_service = SpotifyService()
                artists_data = spotify_service.get_trending_artists(limit=20)
                
                formatted_results = []
                for artist in artists_data:
                    formatted_results.append({
                        'spotify_id': artist.get('id'),
                        'name': artist.get('name'),
                        'genres': artist.get('genres', []),
                        'image_url': artist['images'][0]['url'] if artist.get('images') else None,
                        'followers': artist.get('followers', {}).get('total', 0),
                        'popularity': artist.get('popularity', 0),
                        'spotify_url': artist.get('external_urls', {}).get('spotify'),
                    })
                
                return Response(formatted_results)
            except:
                return Response([])
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=False, methods=['get'], permission_classes=[AllowAny])
    def by_genre(self, request):
        """Get artists by genre from database or Spotify"""
        genre = request.query_params.get('genre', '')
        if not genre:
            return Response({'error': 'Genre parameter required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            # First try database
            artists = self.get_queryset().filter(genres__icontains=genre).order_by('-popularity')[:10]
            if artists.exists():
                serializer = self.get_serializer(artists, many=True)
                return Response(serializer.data)
            
            # Fallback to Spotify (but don't block request)
            try:
                spotify_service = SpotifyService()
                results = spotify_service.search_artists(f"genre:{genre}", limit=10)
                
                formatted_results = []
                for artist in results:
                    formatted_results.append({
                        'spotify_id': artist.get('id'),
                        'name': artist.get('name'),
                        'genres': artist.get('genres', []),
                        'image_url': artist['images'][0]['url'] if artist.get('images') else None,
                        'followers': artist.get('followers', {}).get('total', 0),
                        'popularity': artist.get('popularity', 0),
                        'spotify_url': artist.get('external_urls', {}).get('spotify'),
                    })
                
                return Response(formatted_results)
            except:
                return Response([])
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=False, methods=['get'])
    def spotify_search(self, request):
        """Search artists on Spotify"""
        query = request.query_params.get('q', '')
        if not query:
            return Response({'error': 'Query parameter required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            spotify_service = SpotifyService()
            results = spotify_service.search_artists(query, limit=20)
            
            # Format results for frontend
            formatted_results = []
            for item in results:
                formatted_results.append({
                    'spotify_id': item.get('id'),
                    'name': item.get('name'),
                    'genres': item.get('genres', []),
                    'image_url': item['images'][0]['url'] if item.get('images') else None,
                    'followers': item.get('followers', {}).get('total', 0),
                    'popularity': item.get('popularity', 0),
                    'spotify_url': item.get('external_urls', {}).get('spotify'),
                })
            
            return Response(formatted_results)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class AlbumViewSet(viewsets.ModelViewSet):
    queryset = Album.objects.all()
    serializer_class = AlbumSerializer
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['title', 'artists__name', 'genres']
    ordering_fields = ['popularity', 'release_date', 'average_rating']
    permission_classes = [AllowAny]
    
    @action(detail=True, methods=['get'])
    def reviews(self, request, pk=None):
        album = self.get_object()
        reviews = album.reviews.all()
        serializer = ReviewSerializer(reviews, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'])
    def ratings(self, request, pk=None):
        album = self.get_object()
        ratings = album.user_ratings.all()
        serializer = RatingSerializer(ratings, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def popular(self, request):
        """Get most popular albums"""
        albums = self.get_queryset().order_by('-popularity')[:20]
        serializer = self.get_serializer(albums, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def recent(self, request):
        """Get recently released albums"""
        albums = self.get_queryset().order_by('-release_date')[:20]
        serializer = self.get_serializer(albums, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def highest_rated(self, request):
        """Get highest rated albums"""
        albums = self.get_queryset().filter(total_ratings__gt=0).order_by('-average_rating')[:20]
        serializer = self.get_serializer(albums, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def spotify_search(self, request):
        """Search albums on Spotify"""
        query = request.query_params.get('q', '')
        if not query:
            return Response({'error': 'Query parameter required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            spotify_service = SpotifyService()
            results = spotify_service.search_albums(query, limit=20)
            
            # Format results for frontend
            formatted_results = []
            for item in results:
                formatted_results.append({
                    'spotify_id': item.get('id'),
                    'title': item.get('name'),
                    'artists': [{'name': artist.get('name')} for artist in item.get('artists', [])],
                    'image_url': item['images'][0]['url'] if item.get('images') else None,
                    'release_date': item.get('release_date'),
                    'genres': item.get('genres', []),
                    'spotify_url': item.get('external_urls', {}).get('spotify'),
                    'popularity': item.get('popularity', 0),
                })
            
            return Response(formatted_results)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=False, methods=['get'])
    def trending(self, request):
        """Get trending albums from Spotify"""
        try:
            spotify_service = SpotifyService()
            results = spotify_service.get_new_releases(limit=20)
            
            # Format results for frontend
            formatted_results = []
            for item in results:
                formatted_results.append({
                    'spotify_id': item.get('id'),
                    'title': item.get('name'),
                    'artists': [{'name': artist.get('name')} for artist in item.get('artists', [])],
                    'image_url': item['images'][0]['url'] if item.get('images') else None,
                    'release_date': item.get('release_date'),
                    'genres': item.get('genres', []),
                    'spotify_url': item.get('external_urls', {}).get('spotify'),
                    'popularity': item.get('popularity', 0),
                })
            
            return Response(formatted_results)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=False, methods=['get'])
    def by_genre(self, request):
        """Get albums by genre from Spotify"""
        genre = request.query_params.get('genre', 'rock')
        try:
            spotify_service = SpotifyService()
            # Search for albums by genre
            results = spotify_service.search_albums(f'genre:{genre}', limit=20)
            
            # Format results for frontend
            formatted_results = []
            for item in results:
                formatted_results.append({
                    'spotify_id': item.get('id'),
                    'title': item.get('name'),
                    'artists': [{'name': artist.get('name')} for artist in item.get('artists', [])],
                    'image_url': item['images'][0]['url'] if item.get('images') else None,
                    'release_date': item.get('release_date'),
                    'genres': item.get('genres', []),
                    'spotify_url': item.get('external_urls', {}).get('spotify'),
                    'popularity': item.get('popularity', 0),
                })
            
            return Response(formatted_results)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class TrackViewSet(viewsets.ModelViewSet):
    queryset = Track.objects.all()
    serializer_class = TrackSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['title', 'artists__name']
    permission_classes = [AllowAny]
    
    @action(detail=False, methods=['get'])
    def trending(self, request):
        """Get trending tracks from database (populated from Spotify)"""
        try:
            # Get from database first
            tracks = self.get_queryset().order_by('-popularity')[:20]
            if tracks.exists():
                serializer = self.get_serializer(tracks, many=True)
                return Response(serializer.data)
            
            # If empty, return empty list (don't call slow Spotify API)
            return Response([])
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=False, methods=['get'])
    def by_genre(self, request):
        """Get tracks by genre from database (populated from Spotify)"""
        genre = request.query_params.get('genre', '')
        if not genre:
            return Response({'error': 'Genre parameter required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            # Get from database
            tracks = self.get_queryset().filter(genre__icontains=genre).order_by('-popularity')[:20]
            serializer = self.get_serializer(tracks, many=True)
            return Response(serializer.data)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    
    @action(detail=False, methods=['get'])
    def spotify_search(self, request):
        """Search tracks on Spotify"""
        query = request.query_params.get('q', '')
        if not query:
            return Response({'error': 'Query parameter required'}, status=status.HTTP_400_BAD_REQUEST)
        
        try:
            spotify_service = SpotifyService()
            results = spotify_service.search_tracks(query, limit=20)
            
            # Format results for frontend
            formatted_results = []
            for item in results:
                album = item.get('album', {})
                formatted_results.append({
                    'spotify_id': item.get('id'),
                    'title': item.get('name'),
                    'artists': [{'name': artist.get('name'), 'id': artist.get('id')} for artist in item.get('artists', [])],
                    'album': album.get('name'),
                    'image_url': album['images'][0]['url'] if album.get('images') else None,
                    'duration_ms': item.get('duration_ms'),
                    'preview_url': item.get('preview_url'),
                    'popularity': item.get('popularity', 0),
                    'spotify_url': item.get('external_urls', {}).get('spotify'),
                    'explicit': item.get('explicit', False),
                })
            
            return Response(formatted_results)
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class RatingViewSet(viewsets.ModelViewSet):
    queryset = Rating.objects.all()
    serializer_class = RatingSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Rating.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
        # Update album average rating
        if serializer.instance.album:
            album = serializer.instance.album
            avg_rating = album.user_ratings.aggregate(Avg('rating'))['rating__avg'] or 0
            album.average_rating = avg_rating
            album.total_ratings = album.user_ratings.count()
            album.save()
        
        # Update artist average rating (if it exists as a field)
        if serializer.instance.artist:
            artist = serializer.instance.artist
            if hasattr(artist, 'average_rating'):
                avg_rating = artist.user_ratings.aggregate(Avg('rating'))['rating__avg'] or 0
                artist.average_rating = avg_rating
                artist.total_ratings = artist.user_ratings.count()
                artist.save()
        
        # Update track average rating (if it exists as a field)
        if serializer.instance.track:
            track = serializer.instance.track
            if hasattr(track, 'average_rating'):
                avg_rating = track.user_ratings.aggregate(Avg('rating'))['rating__avg'] or 0
                track.average_rating = avg_rating
                track.total_ratings = track.user_ratings.count()
                track.save()


class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
    filter_backends = [filters.SearchFilter]
    search_fields = ['title', 'content']
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user_param = self.request.query_params.get('user', None)
        if user_param:
            return Review.objects.filter(user__username=user_param)
        return Review.objects.all()
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class SavedAlbumViewSet(viewsets.ModelViewSet):
    queryset = SavedAlbum.objects.all()
    serializer_class = SavedAlbumSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return SavedAlbum.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class UserListViewSet(viewsets.ModelViewSet):
    queryset = UserList.objects.all()
    serializer_class = UserListSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        user_param = self.request.query_params.get('user', None)
        if user_param:
            return UserList.objects.filter(user__username=user_param, is_public=True)
        return UserList.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class UserProfileViewSet(viewsets.ViewSet):
    permission_classes = [AllowAny]
    
    def list(self, request):
        users = User.objects.all()
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data)
    
    def retrieve(self, request, pk=None):
        try:
            user = User.objects.get(username=pk)
            serializer = UserSerializer(user)
            return Response(serializer.data)
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=False, methods=['get', 'post', 'put'], permission_classes=[IsAuthenticated], authentication_classes=[TokenAuthentication])
    def preferences(self, request):
        """Get or update user music preferences"""
        try:
            profile = request.user.profile
        except AttributeError:
            return Response({'error': 'User profile not found'}, status=status.HTTP_404_NOT_FOUND)
        
        if request.method in ['POST', 'PUT']:
            # Update preferences
            data = request.data
            if 'favorite_genres' in data:
                profile.favorite_genres = data['favorite_genres']
            if 'favorite_artists' in data:
                profile.favorite_artists = data['favorite_artists']
            if 'music_moods' in data:
                profile.music_moods = data['music_moods']
            if 'music_decades' in data:
                profile.music_decades = data['music_decades']
            if 'music_types' in data:
                profile.music_types = data['music_types']
            if 'genre_importance' in data:
                profile.genre_importance = float(data['genre_importance'])
            if 'mood_importance' in data:
                profile.mood_importance = float(data['mood_importance'])
            if 'artist_importance' in data:
                profile.artist_importance = float(data['artist_importance'])
            
            profile.save()
            serializer = UserProfileSerializer(profile)
            return Response(serializer.data)
        else:
            # Get preferences
            serializer = UserProfileSerializer(profile)
            return Response(serializer.data)
    
    @action(detail=True, methods=['get'], permission_classes=[IsAuthenticated])
    def follow(self, request, pk=None):
        try:
            user_to_follow = User.objects.get(username=pk)
            profile = request.user.profile
            profile.following.add(user_to_follow.profile)
            return Response({'status': 'following'})
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)
    
    @action(detail=True, methods=['get'], permission_classes=[IsAuthenticated])
    def unfollow(self, request, pk=None):
        try:
            user_to_unfollow = User.objects.get(username=pk)
            profile = request.user.profile
            profile.following.remove(user_to_unfollow.profile)
            return Response({'status': 'unfollowed'})
        except User.DoesNotExist:
            return Response({'error': 'User not found'}, status=status.HTTP_404_NOT_FOUND)


class RecommendationView(APIView):
    """AI-powered music recommendations endpoint"""
    permission_classes = [IsAuthenticated]
    authentication_classes = [TokenAuthentication]

    def get(self, request):
        """Get personalized music recommendations
        
        Query params:
            count: Number of recommendations (3-10, default 5)
            type: Type filter - 'all', 'album', 'artist', or 'track' (default 'all')
        """
        from .recommendation_service import MusicRecommendationService

        # Get count parameter (3-10)
        num_recommendations = request.query_params.get('count', 5)
        try:
            num_recommendations = int(num_recommendations)
            num_recommendations = max(3, min(10, num_recommendations))  # Clamp between 3-10
        except (ValueError, TypeError):
            num_recommendations = 5
        
        # Get type parameter
        rec_type = request.query_params.get('type', 'all')
        if rec_type not in ['all', 'album', 'artist', 'track']:
            rec_type = 'all'

        recommendations = MusicRecommendationService.get_recommendations(
            request.user, num_recommendations, rec_type
        )
        
        # Enrich recommendations with image URLs
        enriched_recommendations = self.enrich_with_images(recommendations)

        return Response(enriched_recommendations)
    
    def enrich_with_images(self, recommendations_data):
        """Add image URLs to recommendations by searching database"""
        if not recommendations_data:
            return recommendations_data
        
        recommendations = recommendations_data.get('recommendations', [])
        
        for rec in recommendations:
            rec_type = rec.get('type', 'album')
            title = rec.get('title', '')
            artists = rec.get('artists', [])
            
            image_url = None
            spotify_url = None
            genres = []
            
            if rec_type == 'album':
                # Search for album in database
                album = Album.objects.filter(title__icontains=title).first()
                if album:
                    image_url = album.image_url
                    spotify_url = album.spotify_url
                    genres = album.genres if isinstance(album.genres, list) else []
            
            elif rec_type == 'artist':
                # Search for artist in database
                artist = Artist.objects.filter(name__icontains=title).first()
                if not artist and artists:
                    artist = Artist.objects.filter(name__icontains=artists[0]).first()
                if artist:
                    image_url = artist.image_url
                    spotify_url = artist.spotify_url
                    genres = artist.genres if isinstance(artist.genres, list) else []
            
            elif rec_type == 'track':
                # Search for track in database
                track = Track.objects.filter(title__icontains=title).first()
                if track:
                    image_url = track.image_url
                    spotify_url = track.spotify_url
                    genres = [track.genre] if track.genre else []
            
            # Add enriched data
            rec['image_url'] = image_url
            rec['spotify_url'] = spotify_url
            rec['genres'] = genres
        
        recommendations_data['recommendations'] = recommendations
        return recommendations_data
