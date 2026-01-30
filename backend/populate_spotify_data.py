#!/usr/bin/env python
"""
Spotify API'den gerçek veri çekerek veritabanını doldurur.
Artists, Albums ve Tracks için gerçek Spotify verilerini kullanır.
"""
import os
import sys
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'music_project.settings')
django.setup()

from music.models import Artist, Album, Track
from music.spotify_service import SpotifyService

# Genre listesi - her birinden veri çekeceğiz
GENRES = [
    'pop', 'rock', 'hip-hop', 'r&b', 'jazz', 'classical', 'electronic',
    'indie', 'country', 'folk', 'metal', 'punk', 'blues', 'soul',
    'funk', 'disco', 'reggae', 'latin', 'k-pop', 'turkish'
]

# Popüler sanatçılar - doğrudan aranacak
POPULAR_ARTISTS = [
    'Taylor Swift', 'Drake', 'The Weeknd', 'Ed Sheeran', 'Ariana Grande',
    'Post Malone', 'Dua Lipa', 'Bad Bunny', 'Harry Styles', 'Beyoncé',
    'Billie Eilish', 'Justin Bieber', 'Doja Cat', 'Olivia Rodrigo', 'Travis Scott',
    'BTS', 'Eminem', 'Rihanna', 'Kanye West', 'Lady Gaga',
    'Bruno Mars', 'Coldplay', 'Imagine Dragons', 'Maroon 5', 'OneRepublic',
    'Adele', 'Selena Gomez', 'Shawn Mendes', 'Miley Cyrus', 'Katy Perry',
    'Kendrick Lamar', 'J. Cole', 'Nicki Minaj', 'Cardi B', 'Megan Thee Stallion',
    'SZA', 'Frank Ocean', 'Tyler, The Creator', 'A$AP Rocky', 'Mac Miller',
    'Arctic Monkeys', 'Tame Impala', 'The 1975', 'MGMT', 'Glass Animals',
    'Daft Punk', 'Calvin Harris', 'David Guetta', 'Marshmello', 'Kygo',
    'Tarkan', 'Sezen Aksu', 'Mor ve Ötesi', 'Duman', 'Teoman',
    'Queen', 'The Beatles', 'Pink Floyd', 'Led Zeppelin', 'AC/DC',
    'Metallica', 'Nirvana', 'Guns N Roses', 'Red Hot Chili Peppers', 'Foo Fighters',
    'Michael Jackson', 'Prince', 'Whitney Houston', 'Mariah Carey', 'Stevie Wonder',
    'Bob Marley', 'Bob Dylan', 'Elvis Presley', 'Frank Sinatra', 'David Bowie'
]

def get_or_create_artist(spotify, artist_data):
    """Spotify artist verisinden Artist objesi oluştur veya getir"""
    spotify_id = artist_data.get('id')
    if not spotify_id:
        return None
    
    # Var olan artist'i kontrol et
    existing = Artist.objects.filter(spotify_id=spotify_id).first()
    if existing:
        return existing
    
    # Image URL al
    images = artist_data.get('images', [])
    image_url = images[0]['url'] if images else None
    
    # Yeni artist oluştur
    artist = Artist.objects.create(
        spotify_id=spotify_id,
        name=artist_data.get('name', 'Unknown Artist'),
        genres=artist_data.get('genres', []),
        popularity=artist_data.get('popularity', 0),
        image_url=image_url,
        spotify_url=artist_data.get('external_urls', {}).get('spotify', ''),
        followers=artist_data.get('followers', {}).get('total', 0)
    )
    return artist


def get_or_create_album(spotify, album_data, artist_objs=None):
    """Spotify album verisinden Album objesi oluştur veya getir"""
    spotify_id = album_data.get('id')
    if not spotify_id:
        return None
    
    # Var olan album'ü kontrol et
    existing = Album.objects.filter(spotify_id=spotify_id).first()
    if existing:
        return existing
    
    # Image URL al
    images = album_data.get('images', [])
    image_url = images[0]['url'] if images else None
    cover_small = images[-1]['url'] if images else None
    
    # Release date
    release_date = album_data.get('release_date', '2020-01-01')
    if len(release_date) == 4:  # Sadece yıl varsa
        release_date = f"{release_date}-01-01"
    elif len(release_date) == 7:  # Yıl-ay varsa
        release_date = f"{release_date}-01"
    
    try:
        album = Album.objects.create(
            spotify_id=spotify_id,
            title=album_data.get('name', 'Unknown Album'),
            release_date=release_date,
            genres=[],  # Album'lerin genellikle genre'si yok, artist'ten alınır
            image_url=image_url or '',
            cover_image_small=cover_small,
            total_tracks=album_data.get('total_tracks', 0),
            spotify_url=album_data.get('external_urls', {}).get('spotify', ''),
            popularity=album_data.get('popularity', 0)
        )
        
        # Artist'leri ekle
        if artist_objs:
            album.artists.set(artist_objs)
        
        return album
    except Exception as e:
        print(f"Error creating album: {e}")
        return None


def get_or_create_track(spotify, track_data, album_obj, artist_objs=None):
    """Spotify track verisinden Track objesi oluştur veya getir"""
    spotify_id = track_data.get('id')
    if not spotify_id:
        return None
    
    # Var olan track'i kontrol et
    existing = Track.objects.filter(spotify_id=spotify_id).first()
    if existing:
        return existing
    
    # Track için image - album'den al veya track'in kendi album'ünden
    image_url = None
    if album_obj and album_obj.image_url:
        image_url = album_obj.image_url
    elif 'album' in track_data and track_data['album'].get('images'):
        images = track_data['album']['images']
        image_url = images[0]['url'] if images else None
    
    try:
        track = Track.objects.create(
            spotify_id=spotify_id,
            album=album_obj,
            title=track_data.get('name', 'Unknown Track'),
            duration_ms=track_data.get('duration_ms', 0),
            preview_url=track_data.get('preview_url', ''),
            track_number=track_data.get('track_number', 1),
            explicit=track_data.get('explicit', False),
            spotify_url=track_data.get('external_urls', {}).get('spotify', ''),
            image_url=image_url,
            popularity=track_data.get('popularity', 0),
            genre=''  # Artist'ten alınabilir
        )
        
        # Artist'leri ekle
        if artist_objs:
            track.artists.set(artist_objs)
        
        return track
    except Exception as e:
        print(f"Error creating track: {e}")
        return None


def populate_from_artist(spotify_service, artist_name, sp):
    """Bir sanatçının tüm verilerini çek"""
    try:
        # Artist'i ara
        results = spotify_service.search_artists(artist_name, limit=1)
        if not results:
            print(f"  ⚠️ Artist not found: {artist_name}")
            return 0, 0, 0
        
        artist_data = results[0]
        
        # Artist detaylarını al (full data için)
        full_artist = spotify_service.get_artist(artist_data['id'])
        if full_artist:
            artist_data = full_artist
        
        artist_obj = get_or_create_artist(spotify_service, artist_data)
        if not artist_obj:
            return 0, 0, 0
        
        albums_created = 0
        tracks_created = 0
        
        # Artist'in albümlerini al
        try:
            albums_result = sp.artist_albums(artist_data['id'], album_type='album,single', limit=10)
            albums = albums_result.get('items', [])
            
            for album_data in albums:
                # Album detaylarını al
                try:
                    full_album = sp.album(album_data['id'])
                    if full_album:
                        album_data = full_album
                except:
                    pass
                
                album_obj = get_or_create_album(spotify_service, album_data, [artist_obj])
                if album_obj:
                    albums_created += 1
                    
                    # Album'ün track'lerini al
                    album_tracks = album_data.get('tracks', {}).get('items', [])
                    for track_data in album_tracks[:15]:  # Max 15 track per album
                        track_obj = get_or_create_track(
                            spotify_service, 
                            track_data, 
                            album_obj, 
                            [artist_obj]
                        )
                        if track_obj:
                            tracks_created += 1
        except Exception as e:
            print(f"  Error getting albums for {artist_name}: {e}")
        
        return 1, albums_created, tracks_created
        
    except Exception as e:
        print(f"  Error processing artist {artist_name}: {e}")
        return 0, 0, 0


def populate_from_genre(spotify_service, genre, sp):
    """Bir genre'dan veri çek"""
    try:
        # Genre'ya göre playlist ara
        playlists = sp.search(q=f"genre:{genre}", type='playlist', limit=3)
        playlist_items = playlists.get('playlists', {}).get('items', [])
        
        total_artists = 0
        total_albums = 0
        total_tracks = 0
        
        for playlist in playlist_items:
            if not playlist:
                continue
            try:
                # Playlist track'lerini al
                playlist_tracks = sp.playlist_tracks(playlist['id'], limit=20)
                tracks = playlist_tracks.get('items', [])
                
                for item in tracks:
                    track_data = item.get('track')
                    if not track_data:
                        continue
                    
                    # Track'in album ve artist bilgilerini al
                    album_data = track_data.get('album', {})
                    artists_data = track_data.get('artists', [])
                    
                    # Artist'leri oluştur
                    artist_objs = []
                    for artist_data in artists_data[:2]:  # Max 2 artist
                        try:
                            full_artist = sp.artist(artist_data['id'])
                            artist_obj = get_or_create_artist(spotify_service, full_artist)
                            if artist_obj:
                                artist_objs.append(artist_obj)
                                total_artists += 1
                        except:
                            pass
                    
                    # Album oluştur
                    album_obj = get_or_create_album(spotify_service, album_data, artist_objs)
                    if album_obj:
                        total_albums += 1
                    
                    # Track oluştur
                    if album_obj:
                        track_obj = get_or_create_track(spotify_service, track_data, album_obj, artist_objs)
                        if track_obj:
                            total_tracks += 1
                    
            except Exception as e:
                print(f"  Error processing playlist: {e}")
                continue
        
        return total_artists, total_albums, total_tracks
        
    except Exception as e:
        print(f"Error processing genre {genre}: {e}")
        return 0, 0, 0


def main():
    print("="*60)
    print("🎵 SPOTIFY DATA POPULATION SCRIPT")
    print("="*60)
    
    try:
        spotify_service = SpotifyService()
        sp = spotify_service.sp
        print("✅ Spotify connection successful!\n")
    except Exception as e:
        print(f"❌ Spotify connection failed: {e}")
        print("Make sure SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET are set in .env")
        sys.exit(1)
    
    total_artists = 0
    total_albums = 0
    total_tracks = 0
    
    # 1. Popüler sanatçılardan veri çek
    print("🎤 Fetching popular artists...")
    print("-" * 40)
    
    for i, artist_name in enumerate(POPULAR_ARTISTS):
        print(f"  [{i+1}/{len(POPULAR_ARTISTS)}] Processing: {artist_name}")
        artists, albums, tracks = populate_from_artist(spotify_service, artist_name, sp)
        total_artists += artists
        total_albums += albums
        total_tracks += tracks
        
        if (i + 1) % 10 == 0:
            print(f"\n  📊 Progress: {Artist.objects.count()} artists, {Album.objects.count()} albums, {Track.objects.count()} tracks\n")
    
    print(f"\n✅ Popular artists done!")
    print(f"   Total so far: {Artist.objects.count()} artists, {Album.objects.count()} albums, {Track.objects.count()} tracks\n")
    
    # 2. Genre'lardan veri çek
    print("🎸 Fetching from genres...")
    print("-" * 40)
    
    for i, genre in enumerate(GENRES):
        print(f"  [{i+1}/{len(GENRES)}] Processing genre: {genre}")
        artists, albums, tracks = populate_from_genre(spotify_service, genre, sp)
        total_artists += artists
        total_albums += albums
        total_tracks += tracks
    
    print(f"\n✅ Genres done!")
    
    # 3. New Releases
    print("\n🆕 Fetching new releases...")
    print("-" * 40)
    
    try:
        new_releases = spotify_service.get_new_releases(limit=50)
        for album_data in new_releases:
            # Artist'leri al
            artist_objs = []
            for artist_data in album_data.get('artists', [])[:2]:
                try:
                    full_artist = sp.artist(artist_data['id'])
                    artist_obj = get_or_create_artist(spotify_service, full_artist)
                    if artist_obj:
                        artist_objs.append(artist_obj)
                except:
                    pass
            
            # Album oluştur
            album_obj = get_or_create_album(spotify_service, album_data, artist_objs)
            
            # Album track'lerini al
            if album_obj:
                try:
                    full_album = sp.album(album_data['id'])
                    album_tracks = full_album.get('tracks', {}).get('items', [])
                    for track_data in album_tracks[:10]:
                        get_or_create_track(spotify_service, track_data, album_obj, artist_objs)
                except:
                    pass
        
        print(f"  ✅ New releases processed!")
    except Exception as e:
        print(f"  Error fetching new releases: {e}")
    
    # Final summary
    print("\n" + "="*60)
    print("📊 FINAL DATABASE SUMMARY")
    print("="*60)
    print(f"✨ Total Artists: {Artist.objects.count()}")
    print(f"✨ Total Albums: {Album.objects.count()}")
    print(f"✨ Total Tracks: {Track.objects.count()}")
    print("="*60)
    
    # Verify images
    artists_with_images = Artist.objects.exclude(image_url__isnull=True).exclude(image_url='').count()
    albums_with_images = Album.objects.exclude(image_url__isnull=True).exclude(image_url='').count()
    tracks_with_images = Track.objects.exclude(image_url__isnull=True).exclude(image_url='').count()
    
    print(f"\n🖼️  Artists with images: {artists_with_images}")
    print(f"🖼️  Albums with images: {albums_with_images}")
    print(f"🖼️  Tracks with images: {tracks_with_images}")
    print("="*60)


if __name__ == '__main__':
    main()
