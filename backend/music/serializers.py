from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Artist, Album, Track, UserProfile, Rating, Review, SavedAlbum, UserList


class ArtistSerializer(serializers.ModelSerializer):
    class Meta:
        model = Artist
        fields = ['id', 'spotify_id', 'name', 'genres', 'popularity', 'image_url', 'spotify_url', 'followers']


class TrackSerializer(serializers.ModelSerializer):
    artists = ArtistSerializer(many=True, read_only=True)
    
    class Meta:
        model = Track
        fields = ['id', 'spotify_id', 'title', 'artists', 'duration_ms', 'preview_url', 'track_number', 'explicit', 'spotify_url', 'image_url', 'popularity', 'genre']


class AlbumSerializer(serializers.ModelSerializer):
    artists = ArtistSerializer(many=True, read_only=True)
    tracks = TrackSerializer(many=True, read_only=True)
    user_ratings = serializers.SerializerMethodField()
    reviews = serializers.SerializerMethodField()
    
    class Meta:
        model = Album
        fields = [
            'id', 'spotify_id', 'title', 'artists', 'release_date', 'genres', 
            'image_url', 'total_tracks', 'spotify_url', 'popularity', 
            'total_ratings', 'average_rating', 'tracks', 'user_ratings', 'reviews'
        ]
    
    def get_user_ratings(self, obj):
        ratings = obj.user_ratings.all()[:5]  # Get latest 5 ratings
        return RatingSerializer(ratings, many=True).data
    
    def get_reviews(self, obj):
        reviews = obj.reviews.all()[:5]  # Get latest 5 reviews
        return ReviewSerializer(reviews, many=True).data


class RatingSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = Rating
        fields = ['id', 'username', 'album', 'artist', 'track', 'rating', 'created_at']


class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = Review
        fields = ['id', 'username', 'album', 'title', 'content', 'rating', 'likes', 'created_at']


class SavedAlbumSerializer(serializers.ModelSerializer):
    album = AlbumSerializer(read_only=True)
    
    class Meta:
        model = SavedAlbum
        fields = ['id', 'album', 'list_name', 'created_at']


class UserListSerializer(serializers.ModelSerializer):
    albums = AlbumSerializer(many=True, read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = UserList
        fields = ['id', 'username', 'name', 'description', 'albums', 'is_public', 'created_at']


class UserProfileSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    email = serializers.CharField(source='user.email', read_only=True)
    followers_count = serializers.SerializerMethodField()
    following_count = serializers.SerializerMethodField()
    
    class Meta:
        model = UserProfile
        fields = [
            'id', 'username', 'email', 'bio', 
            'favorite_genres', 'favorite_artists', 'music_moods', 
            'music_decades', 'music_types',
            'genre_importance', 'mood_importance', 'artist_importance',
            'profile_image', 'followers_count', 'following_count', 'created_at'
        ]
    
    def get_followers_count(self, obj):
        return obj.followers.count()
    
    def get_following_count(self, obj):
        return obj.following.count()


class UserSerializer(serializers.ModelSerializer):
    profile = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'profile']
        extra_kwargs = {
            'password': {'write_only': True}
        }
    
    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        UserProfile.objects.create(user=user)
        return user
