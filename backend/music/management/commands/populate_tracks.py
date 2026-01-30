"""
Django management command to populate tracks in database from Spotify
"""
from django.core.management.base import BaseCommand
from music.models import Track, Album, Artist
from music.spotify_service import SpotifyService

SEARCH_QUERIES = [
    ("Queen", "rock"),
    ("Led Zeppelin", "rock"),
    ("The Beatles", "rock"),
    ("John Lennon", "rock"),
    ("The Weeknd", "pop"),
    ("Ed Sheeran", "pop"),
    ("Harry Styles", "pop"),
    ("Dua Lipa", "pop"),
    ("Dave Brubeck", "jazz"),
    ("Miles Davis", "jazz"),
    ("Bill Evans", "jazz"),
    ("Eminem", "hip-hop"),
    ("Kendrick Lamar", "hip-hop"),
    ("Drake", "hip-hop"),
    ("Martin Garrix", "electronic"),
    ("Ludwig van Beethoven", "classical"),
    ("Wolfgang Amadeus Mozart", "classical"),
    ("Dolly Parton", "country"),
    ("John Denver", "country"),
    ("Modest Mouse", "indie"),
    ("The Killers", "indie"),
]

class Command(BaseCommand):
    help = 'Populate database with tracks from Spotify API'

    def handle(self, *args, **options):
        try:
            spotify = SpotifyService()
        except ValueError as e:
            self.stdout.write(self.style.ERROR(f'Spotify error: {e}'))
            return

        # Get or create default album
        album, _ = Album.objects.get_or_create(
            title="Greatest Hits",
            defaults={
                "spotify_id": "greatest_hits",
                "release_date": "2020-01-01",
                "popularity": 85,
                "total_tracks": 50,
                "genres": ["rock", "pop", "jazz", "hip-hop", "electronic", "classical", "country", "indie"],
                "image_url": "https://via.placeholder.com/300x300?text=Greatest+Hits"
            }
        )

        created_count = 0
        track_number = 1

        # For each artist, fetch their top tracks
        for artist_name, genre in SEARCH_QUERIES:
            try:
                # Search for artist
                artists = spotify.search_artists(artist_name, limit=1)
                if not artists:
                    self.stdout.write(f"  ⊘ Artist not found: {artist_name}")
                    continue

                artist_data = artists[0]
                
                # Create or get artist
                artist, created = Artist.objects.get_or_create(
                    spotify_id=artist_data.get('id'),
                    defaults={
                        "name": artist_data.get('name'),
                        "popularity": artist_data.get('popularity', 0),
                        "followers": artist_data.get('followers', {}).get('total', 0),
                        "genres": artist_data.get('genres', []),
                        "image_url": artist_data.get('images', [{}])[0].get('url') if artist_data.get('images') else None
                    }
                )
                
                # Always update artist data (including image_url)
                artist.name = artist_data.get('name')
                artist.popularity = artist_data.get('popularity', 0)
                artist.followers = artist_data.get('followers', {}).get('total', 0)
                artist.genres = artist_data.get('genres', [])
                artist.image_url = artist_data.get('images', [{}])[0].get('url') if artist_data.get('images') else artist.image_url
                artist.save()

                if created:
                    self.stdout.write(f"  ✓ Created artist: {artist.name}")
                else:
                    self.stdout.write(f"  ✓ Updated artist: {artist.name}")
                
                # Add artist to album if not already
                if not album.artists.filter(id=artist.id).exists():
                    album.artists.add(artist)

                # Get artist's top tracks
                top_tracks = spotify.sp.artist_top_tracks(artist_data.get('id'), country='US')
                tracks_data = top_tracks.get('tracks', [])[:3]  # Get top 3 tracks per artist

                for track_data in tracks_data:
                    track, created = Track.objects.get_or_create(
                        spotify_id=track_data.get('id'),
                        defaults={
                            "title": track_data.get('name'),
                            "album": album,
                            "duration_ms": track_data.get('duration_ms', 0),
                            "popularity": track_data.get('popularity', 0),
                            "genre": genre,
                            "track_number": track_number,
                            "preview_url": track_data.get('preview_url'),
                            "image_url": track_data.get('album', {}).get('images', [{}])[0].get('url') if track_data.get('album', {}).get('images') else None,
                            "spotify_url": track_data.get('external_urls', {}).get('spotify', '')
                        }
                    )
                    
                    # Always update track data (including image_url)
                    track.title = track_data.get('name')
                    track.duration_ms = track_data.get('duration_ms', 0)
                    track.popularity = track_data.get('popularity', 0)
                    track.preview_url = track_data.get('preview_url')
                    track.image_url = track_data.get('album', {}).get('images', [{}])[0].get('url') if track_data.get('album', {}).get('images') else track.image_url
                    track.spotify_url = track_data.get('external_urls', {}).get('spotify', '')
                    track.save()
                    
                    if created:
                        track.artists.add(artist)
                        created_count += 1
                        track_number += 1
                        self.stdout.write(f"    ✓ {track.title}")
                    else:
                        # Update existing track's artists if needed
                        if not track.artists.filter(id=artist.id).exists():
                            track.artists.add(artist)

            except Exception as e:
                self.stdout.write(f"  ✗ Error with {artist_name}: {str(e)}")

        self.stdout.write(
            self.style.SUCCESS(f'\n✓ Successfully created {created_count} tracks from Spotify')
        )
