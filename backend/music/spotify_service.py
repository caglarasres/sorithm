import spotipy
from spotipy.oauth2 import SpotifyClientCredentials
import os
from dotenv import load_dotenv

load_dotenv()

SPOTIFY_CLIENT_ID = os.getenv('SPOTIFY_CLIENT_ID')
SPOTIFY_CLIENT_SECRET = os.getenv('SPOTIFY_CLIENT_SECRET')

class SpotifyService:
    def __init__(self):
        if not SPOTIFY_CLIENT_ID or not SPOTIFY_CLIENT_SECRET or \
           SPOTIFY_CLIENT_ID == 'your_client_id_here' or \
           SPOTIFY_CLIENT_SECRET == 'your_client_secret_here':
            raise ValueError("Spotify credentials not configured. Please set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in .env file")
        
        auth_manager = SpotifyClientCredentials(
            client_id=SPOTIFY_CLIENT_ID,
            client_secret=SPOTIFY_CLIENT_SECRET
        )
        self.sp = spotipy.Spotify(auth_manager=auth_manager)
    
    def search_albums(self, query, limit=20):
        """Spotify'dan albüm ara"""
        try:
            results = self.sp.search(q=query, type='album', limit=limit)
            return results.get('albums', {}).get('items', [])
        except Exception as e:
            print(f"Spotify search error: {e}")
            return []
    
    def search_artists(self, query, limit=20):
        """Spotify'dan sanatçı ara"""
        try:
            results = self.sp.search(q=query, type='artist', limit=limit)
            return results.get('artists', {}).get('items', [])
        except Exception as e:
            print(f"Spotify search error: {e}")
            return []
    
    def search_tracks(self, query, limit=20):
        """Spotify'dan şarkı ara"""
        try:
            results = self.sp.search(q=query, type='track', limit=limit)
            return results.get('tracks', {}).get('items', [])
        except Exception as e:
            print(f"Spotify search error: {e}")
            return []
    
    def get_track(self, track_id):
        """Track detaylarını al"""
        try:
            return self.sp.track(track_id)
        except Exception as e:
            print(f"Spotify get_track error: {e}")
            return None
    
    def get_artist_top_tracks(self, artist_id, country='US'):
        """Sanatçının en popüler şarkılarını al"""
        try:
            results = self.sp.artist_top_tracks(artist_id, country=country)
            return results.get('tracks', [])
        except Exception as e:
            print(f"Spotify artist_top_tracks error: {e}")
            return []
    
    def get_album(self, album_id):
        """Albüm detaylarını al"""
        try:
            return self.sp.album(album_id)
        except Exception as e:
            print(f"Spotify get_album error: {e}")
            return None
    
    def get_artist(self, artist_id):
        """Sanatçı detaylarını al"""
        try:
            return self.sp.artist(artist_id)
        except Exception as e:
            print(f"Spotify get_artist error: {e}")
            return None
    
    def get_new_releases(self, limit=20):
        """Yeni yayınları al"""
        try:
            results = self.sp.new_releases(limit=limit)
            return results.get('albums', {}).get('items', [])
        except Exception as e:
            print(f"Spotify new_releases error: {e}")
            return []
    
    def get_recommendations(self, seed_artists=None, seed_genres=None, limit=20):
        """Öneriler al"""
        try:
            if not seed_artists and not seed_genres:
                return []
            
            recommendations = self.sp.recommendations(
                seed_artists=seed_artists or [],
                seed_genres=seed_genres or [],
                limit=limit
            )
            return recommendations.get('tracks', [])
        except Exception as e:
            print(f"Spotify recommendations error: {e}")
            return []
    
    def get_trending_artists(self, genres=None, limit=50):
        """Get trending artists by searching popular genres"""
        try:
            all_artists = []
            # Only use top 3 genres to keep response time fast
            search_terms = ['pop', 'rock', 'hip hop']
            
            for term in search_terms:
                try:
                    results = self.sp.search(q=f"genre:{term}", type='artist', limit=5)
                    artists = results.get('artists', {}).get('items', [])
                    all_artists.extend(artists)
                except:
                    continue
            
            # Remove duplicates and sort by popularity
            seen = set()
            unique_artists = []
            for artist in all_artists:
                if artist['id'] not in seen:
                    seen.add(artist['id'])
                    unique_artists.append(artist)
            
            return sorted(unique_artists, key=lambda x: x.get('popularity', 0), reverse=True)[:limit]
        except Exception as e:
            print(f"Spotify trending artists error: {e}")
            return []
