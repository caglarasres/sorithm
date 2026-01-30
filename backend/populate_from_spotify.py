#!/usr/bin/env python
"""
Populate database with real data from Spotify API
This script fetches actual artist images, track images, and album images from Spotify
"""

import os
import django
from datetime import datetime

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'music_project.settings')
django.setup()

from music.models import Artist, Album, Track
from music.spotify_service import SpotifyService

# Popular artist names to search for
ARTIST_NAMES = [
    'The Weeknd', 'Drake', 'Eminem', 'Ed Sheeran', 'Ariana Grande',
    'Beyoncé', 'Taylor Swift', 'Post Malone', 'Bruno Mars', 'Billie Eilish',
    'Justin Bieber', 'Dua Lipa', 'Coldplay', 'Imagine Dragons', 'Maroon 5',
    'Kendrick Lamar', 'Travis Scott', 'Bad Bunny', 'J Balvin', 'Rosalía',
    'BTS', 'BLACKPINK', 'Harry Styles', 'Doja Cat', 'The Kid LAROI',
    'Olivia Rodrigo', 'Lil Nas X', 'SZA', 'Tyler, The Creator', 'Kanye West',
    'Adele', 'Rihanna', 'Lady Gaga', 'Katy Perry', 'Miley Cyrus',
    'Shawn Mendes', 'Camila Cabello', 'Selena Gomez', 'Sam Smith', 'Halsey',
    'The Chainsmokers', 'Marshmello', 'Calvin Harris', 'David Guetta', 'Martin Garrix',
    'Queen', 'The Beatles', 'Pink Floyd', 'Led Zeppelin', 'AC/DC',
    'Metallica', 'Nirvana', 'Guns N\' Roses', 'Red Hot Chili Peppers', 'Foo Fighters',
    'Linkin Park', 'Green Day', 'Paramore', 'Fall Out Boy', 'Panic! At The Disco',
    'Arctic Monkeys', 'Radiohead', 'Muse', 'Oasis', 'U2'
]

# Genre searches for more variety
GENRE_SEARCHES = [
    'rock', 'pop', 'hip hop', 'jazz', 'electronic', 'classical', 
    'country', 'indie', 'r&b', 'latin', 'metal', 'reggae'
]


def populate_artists(spotify_service):
    """Fetch and populate artists from Spotify"""
    print("\n🎤 Populating Artists from Spotify...")
    
    created_count = 0
    updated_count = 0
    
    for artist_name in ARTIST_NAMES:
        try:
            results = spotify_service.search_artists(artist_name, limit=1)
            if not results:
                print(f"  ⚠️ No results for: {artist_name}")
                continue
            
            artist_data = results[0]
            spotify_id = artist_data.get('id')
            
            # Get image URL (largest available)
            images = artist_data.get('images', [])
            image_url = images[0]['url'] if images else None
            
            # Create or update artist
            artist, created = Artist.objects.update_or_create(
                spotify_id=spotify_id,
                defaults={
                    'name': artist_data.get('name'),
                    'genres': artist_data.get('genres', []),
                    'popularity': artist_data.get('popularity', 0),
                    'image_url': image_url,
                    'spotify_url': artist_data.get('external_urls', {}).get('spotify'),
                    'followers': artist_data.get('followers', {}).get('total', 0),
                }
            )
            
            if created:
                created_count += 1
                print(f"  ✅ Created: {artist.name}")
            else:
                updated_count += 1
                print(f"  🔄 Updated: {artist.name}")
                
        except Exception as e:
            print(f"  ❌ Error with {artist_name}: {e}")
            continue
    
    print(f"\n📊 Artists: {created_count} created, {updated_count} updated")
    return Artist.objects.all()


def populate_albums_and_tracks(spotify_service, artists):
    """Fetch albums and tracks for each artist"""
    print("\n💿 Populating Albums and Tracks from Spotify...")
    
    albums_created = 0
    tracks_created = 0
    
    for artist in artists[:40]:  # Limit to first 40 artists for speed
        try:
            # Get artist's top tracks (these come with album info)
            top_tracks = spotify_service.get_artist_top_tracks(artist.spotify_id)
            
            if not top_tracks:
                print(f"  ⚠️ No tracks for: {artist.name}")
                continue
            
            print(f"  🎵 Processing {artist.name}...")
            
            # Process albums from top tracks
            processed_albums = set()
            
            for track_data in top_tracks:
                album_data = track_data.get('album', {})
                album_spotify_id = album_data.get('id')
                
                if not album_spotify_id or album_spotify_id in processed_albums:
                    continue
                
                processed_albums.add(album_spotify_id)
                
                # Get album image
                album_images = album_data.get('images', [])
                album_image_url = album_images[0]['url'] if album_images else None
                
                # Parse release date
                release_date_str = album_data.get('release_date', '2024-01-01')
                try:
                    if len(release_date_str) == 4:
                        release_date = datetime.strptime(release_date_str, '%Y').date()
                    elif len(release_date_str) == 7:
                        release_date = datetime.strptime(release_date_str, '%Y-%m').date()
                    else:
                        release_date = datetime.strptime(release_date_str, '%Y-%m-%d').date()
                except:
                    release_date = datetime.now().date()
                
                # Create or update album
                album, album_created = Album.objects.update_or_create(
                    spotify_id=album_spotify_id,
                    defaults={
                        'title': album_data.get('name'),
                        'release_date': release_date,
                        'image_url': album_image_url,
                        'cover_image_small': album_images[1]['url'] if len(album_images) > 1 else album_image_url,
                        'total_tracks': album_data.get('total_tracks', 1),
                        'spotify_url': album_data.get('external_urls', {}).get('spotify'),
                        'popularity': album_data.get('popularity', 0) or track_data.get('popularity', 0),
                        'genres': artist.genres,  # Use artist genres for album
                    }
                )
                
                # Add artist to album
                album.artists.add(artist)
                
                if album_created:
                    albums_created += 1
            
            # Now create tracks
            for track_data in top_tracks:
                track_spotify_id = track_data.get('id')
                album_data = track_data.get('album', {})
                album_spotify_id = album_data.get('id')
                
                try:
                    album = Album.objects.get(spotify_id=album_spotify_id)
                except Album.DoesNotExist:
                    continue
                
                # Track image comes from album
                album_images = album_data.get('images', [])
                track_image_url = album_images[0]['url'] if album_images else None
                
                # Determine genre from artist
                genre = artist.genres[0] if artist.genres else 'pop'
                
                # Create or update track
                track, track_created = Track.objects.update_or_create(
                    spotify_id=track_spotify_id,
                    defaults={
                        'album': album,
                        'title': track_data.get('name'),
                        'duration_ms': track_data.get('duration_ms', 0),
                        'preview_url': track_data.get('preview_url'),
                        'track_number': track_data.get('track_number', 1),
                        'explicit': track_data.get('explicit', False),
                        'spotify_url': track_data.get('external_urls', {}).get('spotify'),
                        'image_url': track_image_url,
                        'popularity': track_data.get('popularity', 0),
                        'genre': genre,
                    }
                )
                
                # Add artists to track
                track.artists.add(artist)
                
                # Also add other artists from the track
                for track_artist in track_data.get('artists', []):
                    if track_artist.get('id') != artist.spotify_id:
                        try:
                            other_artist = Artist.objects.get(spotify_id=track_artist.get('id'))
                            track.artists.add(other_artist)
                        except Artist.DoesNotExist:
                            pass
                
                if track_created:
                    tracks_created += 1
                    
        except Exception as e:
            print(f"  ❌ Error processing {artist.name}: {e}")
            continue
    
    print(f"\n📊 Albums: {albums_created} created")
    print(f"📊 Tracks: {tracks_created} created")


def populate_genre_tracks(spotify_service):
    """Fetch additional tracks by genre search"""
    print("\n🎼 Populating tracks by genre search...")
    
    tracks_created = 0
    
    for genre in GENRE_SEARCHES:
        try:
            print(f"  🔍 Searching genre: {genre}")
            results = spotify_service.search_tracks(f"genre:{genre}", limit=10)
            
            for track_data in results:
                album_data = track_data.get('album', {})
                
                # Get or create the first artist
                track_artists = track_data.get('artists', [])
                if not track_artists:
                    continue
                
                first_artist_data = track_artists[0]
                artist, _ = Artist.objects.get_or_create(
                    spotify_id=first_artist_data.get('id'),
                    defaults={
                        'name': first_artist_data.get('name'),
                        'genres': [genre],
                        'popularity': 50,
                        'image_url': None,  # Will be updated if we search for this artist later
                        'spotify_url': first_artist_data.get('external_urls', {}).get('spotify'),
                        'followers': 0,
                    }
                )
                
                # Parse release date
                release_date_str = album_data.get('release_date', '2024-01-01')
                try:
                    if len(release_date_str) == 4:
                        release_date = datetime.strptime(release_date_str, '%Y').date()
                    elif len(release_date_str) == 7:
                        release_date = datetime.strptime(release_date_str, '%Y-%m').date()
                    else:
                        release_date = datetime.strptime(release_date_str, '%Y-%m-%d').date()
                except:
                    release_date = datetime.now().date()
                
                # Album image
                album_images = album_data.get('images', [])
                album_image_url = album_images[0]['url'] if album_images else None
                
                # Get or create album
                album, _ = Album.objects.get_or_create(
                    spotify_id=album_data.get('id'),
                    defaults={
                        'title': album_data.get('name'),
                        'release_date': release_date,
                        'image_url': album_image_url,
                        'cover_image_small': album_images[1]['url'] if len(album_images) > 1 else album_image_url,
                        'total_tracks': album_data.get('total_tracks', 1),
                        'spotify_url': album_data.get('external_urls', {}).get('spotify'),
                        'popularity': album_data.get('popularity', 0) or track_data.get('popularity', 0),
                        'genres': [genre],
                    }
                )
                album.artists.add(artist)
                
                # Create track
                track_image_url = album_images[0]['url'] if album_images else None
                
                track, created = Track.objects.get_or_create(
                    spotify_id=track_data.get('id'),
                    defaults={
                        'album': album,
                        'title': track_data.get('name'),
                        'duration_ms': track_data.get('duration_ms', 0),
                        'preview_url': track_data.get('preview_url'),
                        'track_number': track_data.get('track_number', 1),
                        'explicit': track_data.get('explicit', False),
                        'spotify_url': track_data.get('external_urls', {}).get('spotify'),
                        'image_url': track_image_url,
                        'popularity': track_data.get('popularity', 0),
                        'genre': genre,
                    }
                )
                track.artists.add(artist)
                
                if created:
                    tracks_created += 1
                    
        except Exception as e:
            print(f"  ❌ Error with genre {genre}: {e}")
            continue
    
    print(f"\n📊 Additional tracks from genre search: {tracks_created}")


def update_artist_images(spotify_service):
    """Update artist images for artists without images"""
    print("\n🖼️ Updating artist images...")
    
    artists_without_images = Artist.objects.filter(image_url__isnull=True) | Artist.objects.filter(image_url='')
    updated_count = 0
    
    for artist in artists_without_images:
        try:
            results = spotify_service.search_artists(artist.name, limit=1)
            if results:
                images = results[0].get('images', [])
                if images:
                    artist.image_url = images[0]['url']
                    artist.save()
                    updated_count += 1
                    print(f"  ✅ Updated image for: {artist.name}")
        except Exception as e:
            print(f"  ❌ Error updating {artist.name}: {e}")
            continue
    
    print(f"\n📊 Artist images updated: {updated_count}")


def main():
    print("="*60)
    print("🎵 SPOTIFY DATA POPULATION SCRIPT")
    print("="*60)
    
    try:
        spotify_service = SpotifyService()
        print("✅ Spotify API connected successfully!")
    except Exception as e:
        print(f"❌ Failed to connect to Spotify API: {e}")
        print("Make sure SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET are set in .env")
        return
    
    # Clear existing data (optional - comment out if you want to keep existing data)
    # print("\n🗑️ Clearing existing data...")
    # Track.objects.all().delete()
    # Album.objects.all().delete()
    # Artist.objects.all().delete()
    
    # Populate data
    artists = populate_artists(spotify_service)
    populate_albums_and_tracks(spotify_service, artists)
    populate_genre_tracks(spotify_service)
    update_artist_images(spotify_service)
    
    # Print summary
    print("\n" + "="*60)
    print("📊 FINAL SUMMARY")
    print("="*60)
    print(f"✨ Total Artists: {Artist.objects.count()}")
    print(f"✨ Total Albums: {Album.objects.count()}")
    print(f"✨ Total Tracks: {Track.objects.count()}")
    print(f"✨ Artists with images: {Artist.objects.exclude(image_url__isnull=True).exclude(image_url='').count()}")
    print(f"✨ Tracks with images: {Track.objects.exclude(image_url__isnull=True).exclude(image_url='').count()}")
    print("="*60)


if __name__ == '__main__':
    main()
