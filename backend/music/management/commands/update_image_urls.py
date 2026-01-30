"""
Django management command to update image URLs for artists and tracks from Spotify
"""
from django.core.management.base import BaseCommand
from music.models import Track, Artist
from music.spotify_service import SpotifyService
import time

class Command(BaseCommand):
    help = 'Update image URLs for artists and tracks from Spotify API'

    def handle(self, *args, **options):
        try:
            spotify = SpotifyService()
        except ValueError as e:
            self.stdout.write(self.style.ERROR(f'Spotify error: {e}'))
            return

        # Update Artists
        self.stdout.write(self.style.SUCCESS('\n=== Updating Artists ==='))
        artists = Artist.objects.filter(spotify_id__isnull=False).exclude(spotify_id='various')
        updated_artists = 0

        for artist in artists:
            try:
                # Get artist from Spotify
                artist_data = spotify.get_artist(artist.spotify_id)
                if not artist_data:
                    self.stdout.write(f"  ⊘ Not found on Spotify: {artist.name}")
                    continue

                # Update image_url if we got one
                new_image_url = None
                if artist_data.get('images'):
                    new_image_url = artist_data['images'][0].get('url')
                
                if new_image_url:
                    artist.image_url = new_image_url
                    artist.popularity = artist_data.get('popularity', artist.popularity)
                    artist.followers = artist_data.get('followers', {}).get('total', artist.followers)
                    artist.genres = artist_data.get('genres', artist.genres)
                    artist.save()
                    updated_artists += 1
                    self.stdout.write(f"  ✓ Updated: {artist.name}")
                else:
                    self.stdout.write(f"  ⊘ No image for: {artist.name}")
                
                # Be nice to Spotify API
                time.sleep(0.5)

            except Exception as e:
                self.stdout.write(f"  ✗ Error updating {artist.name}: {str(e)}")

        self.stdout.write(self.style.SUCCESS(f'\n✓ Updated {updated_artists} artists'))

        # Update Tracks
        self.stdout.write(self.style.SUCCESS('\n=== Updating Tracks ==='))
        tracks = Track.objects.filter(spotify_id__isnull=False)
        updated_tracks = 0

        for track in tracks:
            try:
                # Get track from Spotify using artist top tracks
                # First, get the track's artist
                artist = track.artists.first()
                if not artist or not artist.spotify_id:
                    continue

                # Get artist's top tracks to find this track
                try:
                    top_tracks = spotify.sp.artist_top_tracks(artist.spotify_id, country='US')
                    tracks_data = top_tracks.get('tracks', [])
                    
                    track_data = None
                    for td in tracks_data:
                        if td.get('id') == track.spotify_id:
                            track_data = td
                            break
                    
                    # If not in top tracks, try searching
                    if not track_data:
                        search_results = spotify.sp.search(q=track.title, type='track', limit=5)
                        for td in search_results.get('tracks', {}).get('items', []):
                            if td.get('id') == track.spotify_id:
                                track_data = td
                                break
                    
                    if track_data:
                        # Update image_url from album artwork
                        new_image_url = None
                        if track_data.get('album', {}).get('images'):
                            new_image_url = track_data['album']['images'][0].get('url')
                        
                        if new_image_url:
                            track.image_url = new_image_url
                            track.popularity = track_data.get('popularity', track.popularity)
                            track.save()
                            updated_tracks += 1
                            self.stdout.write(f"  ✓ Updated: {track.title}")
                        else:
                            self.stdout.write(f"  ⊘ No image for: {track.title}")
                
                except Exception as inner_e:
                    self.stdout.write(f"  ⊘ Could not fetch from Spotify: {track.title}")
                
                # Be nice to Spotify API
                time.sleep(0.5)

            except Exception as e:
                self.stdout.write(f"  ✗ Error updating {track.title}: {str(e)}")

        self.stdout.write(self.style.SUCCESS(f'\n✓ Updated {updated_tracks} tracks'))
