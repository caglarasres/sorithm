import os
import django
from datetime import datetime, timedelta
from random import randint, choice, shuffle
import json

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'music_project.settings')
django.setup()

from music.models import Artist, Album, Track

# Genres
genres_list = [
    'pop', 'rock', 'hip-hop', 'r&b', 'jazz', 'classical', 'electronic',
    'indie', 'country', 'folk', 'reggae', 'latin', 'metal', 'punk',
    'blues', 'soul', 'funk', 'disco', 'techno', 'house', 'alternative',
    'experimental', 'ambient', 'acoustic', 'symphonic'
]

# Track names
track_names = [
    'Midnight Dreams', 'Electric Love', 'Sunset Vibes', 'Digital Hearts',
    'Neon Nights', 'Golden Hour', 'Echoes of Tomorrow', 'Velvet Smoke',
    'Crystal Waters', 'Burning Passion', 'Whispered Secrets', 'Thunder Road',
    'Starlight', 'Horizon', 'Awakening', 'Infinity', 'Redemption',
    'Revolution', 'Sanctuary', 'Destiny', 'Euphoria', 'Resonance',
    'Momentum', 'Elevation', 'Illumination', 'Transcendence', 'Harmony',
    'Serenity', 'Vitality', 'Radiance', 'Zenith', 'Nexus',
    'Odyssey', 'Epiphany', 'Crescendo', 'Euphonic', 'Stellar'
]

# Album names
album_names = [
    'Midnight Album', 'Electric Dreams', 'Sunset Collection', 'Digital Age',
    'Neon Era', 'Golden Times', 'Future Echo', 'Velvet Touch',
    'Crystal Sound', 'Burning Heart', 'Secret Whispers', 'Thunder',
    'Stellar Journey', 'Horizon Line', 'New Awakening', 'Infinite',
    'The Redemption', 'The Revolution', 'Sacred Space', 'Destined',
    'Pure Euphoria', 'Resonant Waves', 'Forward Motion', 'Elevated',
    'Luminous', 'Transcendent', 'Harmonic', 'Serene', 'Vital',
    'Radiant', 'Peak Performance', 'Connected'
]

# Popular artists
artists_data = [
    ('The Weeknd', 94, 75000000),
    ('Drake', 93, 70000000),
    ('Eminem', 95, 85000000),
    ('Ed Sheeran', 92, 72000000),
    ('Ariana Grande', 91, 68000000),
    ('Dua Lipa', 90, 65000000),
    ('Post Malone', 89, 62000000),
    ('Billie Eilish', 92, 70000000),
    ('The Beatles', 96, 100000000),
    ('Queen', 94, 95000000),
    ('Pink Floyd', 93, 80000000),
    ('David Bowie', 92, 75000000),
    ('Metallica', 91, 70000000),
    ('Iron Maiden', 90, 65000000),
    ('AC/DC', 92, 85000000),
    ('Led Zeppelin', 95, 100000000),
    ('Pink', 88, 60000000),
    ('Beyoncé', 91, 75000000),
    ('Jay-Z', 90, 72000000),
    ('Kanye West', 89, 68000000),
    ('Kendrick Lamar', 88, 65000000),
    ('Nicki Minaj', 87, 62000000),
    ('Rihanna', 89, 70000000),
    ('Bruno Mars', 88, 68000000),
    ('Justin Bieber', 86, 65000000),
    ('Usher', 87, 60000000),
    ('Chris Brown', 86, 58000000),
    ('Flo Rida', 85, 55000000),
    ('Pitbull', 84, 52000000),
    ('Nelly', 83, 50000000),
    ('50 Cent', 82, 48000000),
    ('Lil Wayne', 81, 46000000),
    ('T.I.', 80, 44000000),
    ('Ludacris', 79, 42000000),
    ('Soulja Boy', 78, 40000000),
    ('Snoop Dogg', 87, 65000000),
    ('Tupac', 89, 70000000),
    ('Biggie', 88, 68000000),
    ('Jay-Z', 90, 72000000),
    ('Nas', 85, 60000000),
    ('Andre 3000', 84, 55000000),
    ('Ice Cube', 83, 50000000),
    ('MC Hammer', 81, 45000000),
    ('DJ Kool Herc', 80, 40000000),
    ('Grandmaster Flash', 79, 38000000),
    ('Kool & The Gang', 82, 48000000),
    ('Earth, Wind & Fire', 84, 60000000),
    ('Marvin Gaye', 85, 65000000),
    ('Stevie Wonder', 86, 70000000),
    ('Al Green', 82, 50000000),
    ('Otis Redding', 81, 48000000),
    ('Sam Cooke', 80, 45000000),
    ('Aretha Franklin', 87, 72000000),
    ('Etta James', 83, 55000000),
    ('Billie Holiday', 81, 50000000),
    ('Frank Sinatra', 88, 75000000),
    ('Dean Martin', 83, 55000000),
    ('Ella Fitzgerald', 84, 60000000),
    ('Nat King Cole', 85, 65000000),
    ('Louis Armstrong', 86, 70000000),
    ('Jazz Masters', 80, 40000000),
    ('Miles Davis', 85, 60000000),
    ('John Coltrane', 84, 58000000),
    ('Charlie Parker', 82, 50000000),
    ('Thelonious Monk', 81, 48000000),
    ('Duke Ellington', 86, 65000000),
    ('Count Basie', 83, 55000000),
]

print("🎵 Creating artists...")
artists = []
for i, (name, popularity, followers) in enumerate(artists_data):
    # Avoid duplicates
    if Artist.objects.filter(name=name).exists():
        artists.append(Artist.objects.get(name=name))
        continue
    
    artist = Artist.objects.create(
        spotify_id=f'artist_{i}_{name.lower().replace(" ", "_")}',
        name=name,
        genres=json.dumps([choice(genres_list) for _ in range(2)]),
        popularity=popularity,
        image_url=f'https://picsum.photos/300/300?random={i}',
        spotify_url=f'https://open.spotify.com/artist/artist_{i}',
        followers=followers
    )
    artists.append(artist)
    if (i + 1) % 10 == 0:
        print(f"  Created {i + 1} artists...")

print(f"\n✅ Total artists: {Artist.objects.count()}")

# Albums
print("\n🎼 Creating albums...")
base_date = datetime(2000, 1, 1)
album_count = 0

for i in range(200):  # 200 albüm
    album = Album.objects.create(
        spotify_id=f'album_{i}',
        title=f'{choice(album_names)} #{i + 1}',
        release_date=(base_date + timedelta(days=i * 10)).date(),
        genres=json.dumps([choice(genres_list) for _ in range(2)]),
        image_url=f'https://picsum.photos/300/300?random={100+i}',
        total_tracks=randint(10, 25),
        spotify_url=f'https://open.spotify.com/album/album_{i}',
        popularity=randint(60, 99),
        total_ratings=randint(100, 5000),
        average_rating=round(randint(50, 100) / 10.0, 1)
    )
    
    # Add 1-4 random artists to album
    num_artists = randint(1, 4)
    album_artists = []
    for _ in range(num_artists):
        album_artists.append(choice(artists))
    album.artists.set(album_artists)
    
    album_count += 1
    if album_count % 50 == 0:
        print(f"  Created {album_count} albums...")

print(f"\n✅ Total albums: {Album.objects.count()}")

# Tracks
print("\n🎵 Creating tracks...")
albums = Album.objects.all()
track_count = 0

for album in albums:
    num_tracks = randint(10, 20)
    for track_num in range(1, num_tracks + 1):
        track = Track.objects.create(
            spotify_id=f'track_{album.id}_{track_num}',
            album=album,
            title=f'{choice(track_names)}',
            duration_ms=randint(180000, 420000),
            preview_url=f'https://p.scdn.co/preview/{album.id}_{track_num}',
            track_number=track_num,
            explicit=choice([True, False]),
            spotify_url=f'https://open.spotify.com/track/track_{album.id}_{track_num}',
            image_url=album.image_url,
            popularity=randint(40, 95),
            genre=choice(genres_list),
            total_ratings=randint(10, 1000),
            average_rating=round(randint(40, 100) / 10.0, 1)
        )
        
        # Add 1-3 random artists to track
        num_artists = randint(1, 3)
        track_artists = []
        for _ in range(num_artists):
            track_artists.append(choice(artists))
        track.artists.set(track_artists)
        
        track_count += 1
    
    if Album.objects.filter(pk__lte=album.id).count() % 20 == 0:
        print(f"  Created {track_count} tracks from {Album.objects.filter(pk__lte=album.id).count()} albums...")

print(f"\n✅ Total tracks: {Track.objects.count()}")

print("\n" + "="*50)
print("📊 DATASET SUMMARY")
print("="*50)
print(f"✨ Artists: {Artist.objects.count()}")
print(f"✨ Albums: {Album.objects.count()}")
print(f"✨ Tracks: {Track.objects.count()}")
print(f"✨ Genres: {len(genres_list)}")
print("="*50)
