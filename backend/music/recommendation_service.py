"""
Music recommendation service using Gemini AI
"""
import os
import json
import random
from typing import List, Dict, Any
import google.generativeai as genai
from django.conf import settings
from .models import User, Rating, Album, Artist, Track, UserProfile

# Get Gemini API key from environment
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY')


class MusicRecommendationService:
    """Service for generating music recommendations using Gemini AI"""

    @staticmethod
    def exploration_ratio(user: User) -> float:
        """Calculate exploration vs exploitation ratio based on user maturity"""
        total_ratings = Rating.objects.filter(user=user).count()
        
        if total_ratings < 10:
            return 0.6   # new user → 60% discovery, 40% safe
        elif total_ratings < 50:
            return 0.4   # medium user → 40% discovery, 60% safe
        else:
            return 0.25  # mature user → 25% discovery, 75% safe

    @staticmethod
    def get_user_profile_data(user: User) -> Dict[str, Any]:
        """Get user's preferences and rating history"""
        try:
            user_profile = UserProfile.objects.get(user=user)
            preferences = {
                'favorite_genres': user_profile.favorite_genres if hasattr(user_profile, 'favorite_genres') else [],
                'disliked_genres': user_profile.disliked_genres if hasattr(user_profile, 'disliked_genres') else [],
                'artist_importance': user_profile.artist_importance if hasattr(user_profile, 'artist_importance') else 5,
            }
        except UserProfile.DoesNotExist:
            preferences = {
                'favorite_genres': [],
                'disliked_genres': [],
                'artist_importance': 5,
            }

        # Get user's ratings
        ratings = Rating.objects.filter(user=user).select_related('album', 'artist', 'track')

        rated_albums = []
        rated_artists = []
        rated_tracks = []
        average_rating = 0

        for rating in ratings:
            if rating.album:
                rated_albums.append({
                    'title': rating.album.title,
                    'artists': [a.name for a in rating.album.artists.all()],
                    'genres': rating.album.genres,
                    'rating': rating.rating,
                })
            if rating.artist:
                rated_artists.append({
                    'name': rating.artist.name,
                    'genres': rating.artist.genres,
                    'rating': rating.rating,
                })
            if rating.track:
                rated_tracks.append({
                    'title': rating.track.title,
                    'artists': [a.name for a in rating.track.artists.all()],
                    'rating': rating.rating,
                })

        if ratings.count() > 0:
            average_rating = sum(r.rating for r in ratings) / ratings.count()

        return {
            'preferences': preferences,
            'rated_albums': rated_albums[:10],  # Last 10
            'rated_artists': rated_artists[:10],
            'rated_tracks': rated_tracks[:10],
            'average_rating': average_rating,
            'total_ratings': ratings.count(),
        }

    @staticmethod
    def generate_recommendations(user: User, num_recommendations: int = 5, rec_type: str = 'all') -> List[Dict[str, Any]]:
        """Generate music recommendations using Gemini
        
        Args:
            user: User to generate recommendations for
            num_recommendations: Number of recommendations (3-10)
            rec_type: Type filter - 'all', 'album', 'artist', or 'track'
        """
        
        if not GEMINI_API_KEY:
            # Return fallback recommendations based on user's favorite genres
            return MusicRecommendationService.generate_fallback_recommendations(user, num_recommendations, rec_type)

        # Gather user data
        user_data = MusicRecommendationService.get_user_profile_data(user)
        
        # Type-specific instruction
        type_instruction = {
            'album': 'ONLY albums (no artists or tracks)',
            'artist': 'ONLY artists (no albums or tracks)',
            'track': 'ONLY individual tracks/songs (no albums or artists)',
            'all': 'a mix of albums, artists, and tracks'
        }.get(rec_type, 'a mix of albums, artists, and tracks')

        # Prepare the prompt for Gemini - more humanized
        prompt = f"""Sen bir müzik uzmanısın. Kullanıcının dinleme alışkanlıklarına göre kişiselleştirilmiş öneriler yap.

Kullanıcı Profili:
- Sevdiği Türler: {', '.join(user_data['preferences']['favorite_genres']) or 'Belirtilmemiş'}
- Sevmediği Türler: {', '.join(user_data['preferences']['disliked_genres']) or 'Yok'}
- Sanatçı Önem Derecesi (1-10): {user_data['preferences']['artist_importance']}
- Ortalama Puanı: {user_data['average_rating']:.1f}/10
- Toplam Değerlendirme: {user_data['total_ratings']}

Son Beğenilen Albümler:
{json.dumps(user_data['rated_albums'][:5], indent=2, ensure_ascii=False)}

Son Beğenilen Sanatçılar:
{json.dumps(user_data['rated_artists'][:5], indent=2, ensure_ascii=False)}

Son Beğenilen Şarkılar:
{json.dumps(user_data['rated_tracks'][:5], indent=2, ensure_ascii=False)}

ÖNEMLİ: Sadece {type_instruction} öner!

{num_recommendations} adet öneri yap. Her öneri için:
1. Başlık (title)
2. Tür (type): {'album' if rec_type == 'album' else 'artist' if rec_type == 'artist' else 'track' if rec_type == 'track' else 'album/artist/track'}
3. Sanatçı(lar) (artists): Liste olarak
4. Kısa ve samimi bir neden (reason): Max 1-2 cümle, arkadaşça bir dille
5. Tahmini beğeni puanı (rating): 1-10

Cevabını SADECE JSON array olarak ver, başka metin ekleme:
[{{"title": "...", "type": "...", "artists": ["..."], "reason": "...", "rating": 8}}]
"""

        try:
            # Use Gemini API if available
            if GEMINI_API_KEY:
                try:
                    # New google-genai API uses GenerativeModel
                    from google.genai import GenerativeModel
                    
                    model = GenerativeModel('gemini-2.0-flash', api_key=GEMINI_API_KEY)
                    response = model.generate_content(prompt)
                    
                    # Parse the response
                    response_text = response.text
                    
                    # Try to extract JSON from the response
                    import re
                    json_match = re.search(r'\[[\s\S]*\]', response_text)
                    if json_match:
                        recommendations = json.loads(json_match.group())
                        # Filter by type if specified
                        if rec_type != 'all':
                            recommendations = [r for r in recommendations if r.get('type') == rec_type]
                        return recommendations[:num_recommendations]
                    else:
                        # If no JSON found, try to parse the whole response
                        recommendations = json.loads(response_text)
                        if rec_type != 'all':
                            recommendations = [r for r in recommendations if r.get('type') == rec_type]
                        return recommendations[:num_recommendations]
                except (ImportError, AttributeError) as e:
                    print(f"Gemini API error: {e}")
                    # If new API doesn't work, fall back
                    return MusicRecommendationService.generate_fallback_recommendations(user, num_recommendations, rec_type)
            else:
                # No API key, use fallback
                return MusicRecommendationService.generate_fallback_recommendations(user, num_recommendations, rec_type)
                
        except Exception as e:
            print(f"Error generating recommendations: {e}")
            return MusicRecommendationService.generate_fallback_recommendations(user, num_recommendations, rec_type)

    @staticmethod
    def normalize_genre(genre: str) -> str:
        """Normalize genre names for comparison"""
        return genre.lower().strip().replace('&', '-').replace(' ', '')
    
    @staticmethod
    def genres_match(album_genres, favorite_genres) -> bool:
        """Check if any album genre matches favorite genres"""
        if not album_genres:
            return False
        
        if isinstance(album_genres, str):
            album_genres = [g.strip() for g in album_genres.split(',')]
        
        album_genres_norm = [MusicRecommendationService.normalize_genre(g) for g in album_genres]
        fav_genres_norm = [MusicRecommendationService.normalize_genre(g) for g in favorite_genres]
        
        for ag in album_genres_norm:
            if ag in fav_genres_norm:
                return True
        return False
    
    @staticmethod
    def diversify_recommendations(albums: List, max_items: int = 5) -> List:
        """Diversify albums by popularity - mix popular with less popular"""
        if not albums:
            return []
        
        # Sort by popularity
        sorted_albums = sorted(albums, key=lambda a: a.popularity, reverse=True)
        
        # Take alternating: popular, less popular, popular, etc.
        result = []
        popular_idx = 0
        unpopular_idx = len(sorted_albums) // 2
        
        while len(result) < min(max_items, len(sorted_albums)):
            if popular_idx < len(sorted_albums) // 2:
                result.append(sorted_albums[popular_idx])
                popular_idx += 1
            if len(result) < max_items and unpopular_idx < len(sorted_albums):
                result.append(sorted_albums[unpopular_idx])
                unpopular_idx += 1
        
        return result[:max_items]

    @staticmethod
    def generate_fallback_recommendations(user: User, num_recommendations: int = 5, rec_type: str = 'all') -> List[Dict[str, Any]]:
        """Generate recommendations based on user preferences and rating history with diversity
        
        Args:
            user: User to generate recommendations for
            num_recommendations: Number of recommendations (3-10)
            rec_type: Type filter - 'all', 'album', 'artist', or 'track'
        """
        recommendations = []
        seen_titles = set()
        artist_counter = {}  # Track artist appearances to prevent repetition
        MAX_ARTIST_APPEARANCES = 1  # Max 1 item per artist
        
        # Get user profile and preferences
        try:
            user_profile = UserProfile.objects.get(user=user)
            favorite_genres = user_profile.favorite_genres if hasattr(user_profile, 'favorite_genres') else []
            artist_importance = user_profile.artist_importance if hasattr(user_profile, 'artist_importance') else 5
        except UserProfile.DoesNotExist:
            favorite_genres = []
            artist_importance = 5

        # Calculate exploration ratio
        total_ratings = Rating.objects.filter(user=user).count()
        explore_ratio = MusicRecommendationService.exploration_ratio(user)
        explore_count = int(num_recommendations * explore_ratio)
        exploit_count = num_recommendations - explore_count

        # Get rated items
        rated_artists_qs = Rating.objects.filter(user=user, artist__isnull=False).select_related('artist').order_by('-rating')
        rated_albums_qs = Rating.objects.filter(user=user, album__isnull=False).select_related('album').order_by('-rating')
        rated_tracks_qs = Rating.objects.filter(user=user, track__isnull=False).select_related('track').order_by('-rating')

        # Extract IDs of already-rated items
        rated_artist_ids = set(Rating.objects.filter(user=user, artist__isnull=False).values_list('artist_id', flat=True))
        rated_album_ids = set(Rating.objects.filter(user=user, album__isnull=False).values_list('album_id', flat=True))
        rated_track_ids = set(Rating.objects.filter(user=user, track__isnull=False).values_list('track_id', flat=True))

        def can_add_artist(artists):
            """Check if adding this recommendation would exceed artist limit"""
            for a in artists:
                if artist_counter.get(a, 0) >= MAX_ARTIST_APPEARANCES:
                    return False
            return True

        def track_artists(artists):
            """Track that these artists have been recommended"""
            for a in artists:
                artist_counter[a] = artist_counter.get(a, 0) + 1
        
        # Clean reason templates
        album_reasons = [
            "Matches your taste",
            "Right up your alley",
            "Similar to what you like",
            "Worth checking out",
            "Based on your preferences"
        ]
        
        track_reasons = [
            "You might enjoy this",
            "Add to your playlist",
            "Fits your style",
            "Good match for you",
            "Worth a listen"
        ]
        
        artist_reasons = [
            "Check out this artist",
            "Similar to your favorites",
            "You might like their work",
            "Worth following",
            "Matches your taste"
        ]
        
        explore_reasons = [
            "Something different",
            "Expand your horizons",
            "Try something new",
            "A fresh discovery",
            "Outside your usual picks"
        ]

        # EXPLOITATION PHASE: Safe recommendations from preferences
        # Only add albums if type is 'all' or 'album'
        if (rec_type in ['all', 'album']) and exploit_count > 0 and favorite_genres:
            all_albums = list(Album.objects.exclude(id__in=rated_album_ids).all()[:500])
            genre_matched_albums = [a for a in all_albums if MusicRecommendationService.genres_match(a.genres, favorite_genres)]
            
            if genre_matched_albums:
                random.shuffle(genre_matched_albums)
                
                for album in genre_matched_albums:
                    if len(recommendations) >= exploit_count:
                        break
                    if album.title not in seen_titles:
                        artists = [a.name for a in album.artists.all()][:2]
                        if can_add_artist(artists):
                            recommendations.append({
                                'title': album.title,
                                'type': 'album',
                                'artists': artists,
                                'reason': random.choice(album_reasons),
                                'rating': random.randint(7, 9)
                            })
                            seen_titles.add(album.title)
                            track_artists(artists)

        # Fill exploitation with tracks if needed (only if type allows)
        if (rec_type in ['all', 'track']) and len(recommendations) < exploit_count and artist_importance > 3:
            top_rated_artists = list(rated_artists_qs[:5])
            favorite_artist_ids = [r.artist_id for r in top_rated_artists if r.artist_id]
            
            if favorite_artist_ids:
                all_tracks = list(Track.objects.exclude(id__in=rated_track_ids).filter(
                    artists__id__in=favorite_artist_ids
                ).distinct()[:200])
                
                random.shuffle(all_tracks)
                
                for track in all_tracks:
                    if len(recommendations) >= exploit_count:
                        break
                    if track.title not in seen_titles:
                        artists = [a.name for a in track.artists.all()][:2]
                        if can_add_artist(artists):
                            recommendations.append({
                                'title': track.title,
                                'type': 'track',
                                'artists': artists,
                                'reason': random.choice(track_reasons),
                                'rating': random.randint(7, 9)
                            })
                            seen_titles.add(track.title)
                            track_artists(artists)

        # EXPLORATION PHASE: Controlled novelty
        # Strategy 1: Adjacent genres - albums (if type allows)
        if (rec_type in ['all', 'album']) and len(recommendations) < num_recommendations and favorite_genres:
            other_albums = list(Album.objects.exclude(id__in=rated_album_ids).all()[:500])
            random.shuffle(other_albums)
            
            for album in other_albums:
                if len(recommendations) >= num_recommendations:
                    break
                if album.title not in seen_titles:
                    # Skip if already matches favorite (we want discovery)
                    if album.genres and not MusicRecommendationService.genres_match(album.genres, favorite_genres):
                        artists = [a.name for a in album.artists.all()][:2]
                        if can_add_artist(artists):
                            recommendations.append({
                                'title': album.title,
                                'type': 'album',
                                'artists': artists,
                                'reason': random.choice(explore_reasons),
                                'rating': random.randint(6, 8)
                            })
                            seen_titles.add(album.title)
                            track_artists(artists)

        # Strategy 2: Random tracks (if type allows)
        if (rec_type in ['all', 'track']) and len(recommendations) < num_recommendations:
            all_tracks = list(Track.objects.exclude(id__in=rated_track_ids).all()[:500])
            random.shuffle(all_tracks)
            
            for track in all_tracks:
                if len(recommendations) >= num_recommendations:
                    break
                if track.title not in seen_titles:
                    artists = [a.name for a in track.artists.all()][:2]
                    if can_add_artist(artists):
                        recommendations.append({
                            'title': track.title,
                            'type': 'track',
                            'artists': artists,
                            'reason': random.choice(explore_reasons),
                            'rating': random.randint(6, 8)
                        })
                        seen_titles.add(track.title)
                        track_artists(artists)

        # Strategy 3: Random artists (if type allows)
        if (rec_type in ['all', 'artist']) and len(recommendations) < num_recommendations:
            all_artists = list(Artist.objects.exclude(id__in=rated_artist_ids).all()[:300])
            random.shuffle(all_artists)
            
            for artist in all_artists:
                if len(recommendations) >= num_recommendations:
                    break
                if artist.name not in seen_titles:
                    if can_add_artist([artist.name]):
                        recommendations.append({
                            'title': artist.name,
                            'type': 'artist',
                            'artists': [artist.name],
                            'reason': random.choice(artist_reasons),
                            'rating': random.randint(6, 8)
                        })
                        seen_titles.add(artist.name)
                        track_artists([artist.name])

        # Final fallback based on type
        if len(recommendations) < num_recommendations:
            if rec_type == 'album' or rec_type == 'all':
                all_albums = list(Album.objects.exclude(id__in=rated_album_ids).all()[:300])
                random.shuffle(all_albums)
                
                for album in all_albums:
                    if len(recommendations) >= num_recommendations:
                        break
                    if album.title not in seen_titles:
                        artists = [a.name for a in album.artists.all()][:2]
                        if can_add_artist(artists):
                            recommendations.append({
                                'title': album.title,
                                'type': 'album',
                                'artists': artists,
                                'reason': random.choice(album_reasons),
                                'rating': random.randint(5, 7)
                            })
                            seen_titles.add(album.title)
                            track_artists(artists)
            
            elif rec_type == 'track':
                all_tracks = list(Track.objects.exclude(id__in=rated_track_ids).all()[:300])
                random.shuffle(all_tracks)
                
                for track in all_tracks:
                    if len(recommendations) >= num_recommendations:
                        break
                    if track.title not in seen_titles:
                        artists = [a.name for a in track.artists.all()][:2]
                        if can_add_artist(artists):
                            recommendations.append({
                                'title': track.title,
                                'type': 'track',
                                'artists': artists,
                                'reason': random.choice(track_reasons),
                                'rating': random.randint(5, 7)
                            })
                            seen_titles.add(track.title)
                            track_artists(artists)
            
            elif rec_type == 'artist':
                all_artists = list(Artist.objects.exclude(id__in=rated_artist_ids).all()[:300])
                random.shuffle(all_artists)
                
                for artist in all_artists:
                    if len(recommendations) >= num_recommendations:
                        break
                    if artist.name not in seen_titles:
                        if can_add_artist([artist.name]):
                            recommendations.append({
                                'title': artist.name,
                                'type': 'artist',
                                'artists': [artist.name],
                                'reason': random.choice(artist_reasons),
                                'rating': random.randint(5, 7)
                            })
                            seen_titles.add(artist.name)
                            track_artists([artist.name])

        return recommendations[:num_recommendations]

    @staticmethod
    def get_recommendations(user: User, num_recommendations: int = 5, rec_type: str = 'all') -> Dict[str, Any]:
        """Get recommendations for a user
        
        Args:
            user: The user to get recommendations for
            num_recommendations: Number of recommendations (3-10)
            rec_type: Type of recommendations - 'all', 'album', 'artist', or 'track'
        """
        # Clamp num_recommendations between 3 and 10
        num_recommendations = max(3, min(10, num_recommendations))
        
        recommendations = MusicRecommendationService.generate_recommendations(
            user, num_recommendations, rec_type
        )
        
        user_data = MusicRecommendationService.get_user_profile_data(user)
        
        # Generate humanized summary
        summary = MusicRecommendationService.generate_humanized_summary(recommendations, user_data, rec_type)
        
        # Get user's music taste profile
        taste_profile = MusicRecommendationService.get_taste_profile(user, user_data)

        return {
            'user': user.username,
            'preferences': user_data['preferences'],
            'taste_profile': taste_profile,
            'recommendations': recommendations,
            'summary': summary,
            'rec_type': rec_type,
            'total_count': len(recommendations),
        }
    
    @staticmethod
    def get_taste_profile(user: User, user_data: Dict) -> Dict[str, Any]:
        """Analyze user's music taste and return a profile"""
        
        # Collect all genres from rated items
        all_genres = []
        for album in user_data.get('rated_albums', []):
            if album.get('genres'):
                genres = album['genres'] if isinstance(album['genres'], list) else [album['genres']]
                all_genres.extend(genres)
        
        for artist in user_data.get('rated_artists', []):
            if artist.get('genres'):
                genres = artist['genres'] if isinstance(artist['genres'], list) else [artist['genres']]
                all_genres.extend(genres)
        
        # Count genre frequencies
        genre_counts = {}
        for genre in all_genres:
            if genre:
                genre_counts[genre] = genre_counts.get(genre, 0) + 1
        
        # Sort by frequency
        top_genres = sorted(genre_counts.items(), key=lambda x: x[1], reverse=True)[:5]
        
        # Determine listening mood/style
        moods = []
        favorite_genres = user_data.get('preferences', {}).get('favorite_genres', [])
        
        # Analyze moods from genres
        energetic_genres = ['rock', 'metal', 'punk', 'electronic', 'dance', 'hip-hop', 'edm']
        chill_genres = ['jazz', 'ambient', 'lo-fi', 'acoustic', 'folk', 'classical', 'soul']
        emotional_genres = ['r&b', 'soul', 'blues', 'indie', 'alternative']
        party_genres = ['pop', 'dance', 'disco', 'latin', 'reggaeton', 'hip-hop']
        
        for genre in favorite_genres + [g[0] for g in top_genres]:
            genre_lower = genre.lower() if genre else ''
            if any(g in genre_lower for g in energetic_genres):
                moods.append('energetic')
            if any(g in genre_lower for g in chill_genres):
                moods.append('chill')
            if any(g in genre_lower for g in emotional_genres):
                moods.append('emotional')
            if any(g in genre_lower for g in party_genres):
                moods.append('upbeat')
        
        # Remove duplicates and get top moods
        unique_moods = list(dict.fromkeys(moods))[:3]
        
        # Listening patterns
        total_ratings = user_data.get('total_ratings', 0)
        avg_rating = user_data.get('average_rating', 0)
        
        if avg_rating >= 8:
            rating_style = "Selective listener with high standards"
        elif avg_rating >= 6:
            rating_style = "Balanced listener with diverse taste"
        else:
            rating_style = "Explorer who tries new things"
        
        return {
            'top_genres': [g[0] for g in top_genres],
            'listening_moods': unique_moods if unique_moods else ['explorer'],
            'rating_style': rating_style,
            'total_ratings': total_ratings,
            'average_rating': round(avg_rating, 1),
            'favorite_artists': [a.get('name') for a in user_data.get('rated_artists', [])[:3] if a.get('rating', 0) >= 7],
        }
    
    @staticmethod
    def generate_humanized_summary(recommendations: List, user_data: Dict, rec_type: str) -> str:
        """Generate a clean, minimal summary"""
        
        if not recommendations:
            return "Rate more music to get personalized recommendations."
        
        favorite_genres = user_data.get('preferences', {}).get('favorite_genres', [])
        total_ratings = user_data.get('total_ratings', 0)
        
        # Type-specific intro
        type_intros = {
            'track': "Selected tracks for you",
            'album': "Albums worth exploring", 
            'artist': "Artists you might like",
            'all': "Curated picks for you"
        }
        
        intro = type_intros.get(rec_type, type_intros['all'])
        
        # Build personalized message
        parts = [intro]
        
        if favorite_genres:
            genre_text = ", ".join(favorite_genres[:2])
            parts.append(f"Based on your interest in {genre_text}")
        
        if total_ratings > 20:
            parts.append(f"and {total_ratings} ratings analyzed")
        elif total_ratings > 5:
            parts.append("and your rating history")
        
        return ". ".join(parts) + "."
