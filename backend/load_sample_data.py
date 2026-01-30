import os
import django
from datetime import datetime

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'music_project.settings')
django.setup()

from music.models import Artist, Album

# Örnek sanatçıları ekle
taylor = Artist.objects.create(
    spotify_id='06HL4z0CvFAxyc27GXpf94',
    name='Taylor Swift',
    genres=['pop', 'country-pop'],
    popularity=95,
    image_url='https://via.placeholder.com/300?text=Taylor+Swift',
    spotify_url='https://open.spotify.com/artist/06HL4z0CvFAxyc27GXpf94',
    followers=80000000
)

the_weeknd = Artist.objects.create(
    spotify_id='1Xyo4u8uXC1ZmMpatF05PJ',
    name='The Weeknd',
    genres=['r-b', 'hip-hop', 'pop'],
    popularity=94,
    image_url='https://via.placeholder.com/300?text=The+Weeknd',
    spotify_url='https://open.spotify.com/artist/1Xyo4u8uXC1ZmMpatF05PJ',
    followers=75000000
)

# Örnek albümleri ekle
album1 = Album.objects.create(
    spotify_id='7lpR8Ym3t5fxW3bQlwQFpe',
    title='Midnights',
    release_date='2022-10-21',
    genres=['pop', 'alternative'],
    image_url='https://via.placeholder.com/300?text=Midnights',
    total_tracks=13,
    spotify_url='https://open.spotify.com/album/7lpR8Ym3t5fxW3bQlwQFpe',
    popularity=95,
    total_ratings=1000,
    average_rating=8.5
)
album1.artists.add(taylor)

album2 = Album.objects.create(
    spotify_id='0VjIjW4GlUZAMYd2vXMwbU',
    title='After Hours',
    release_date='2020-03-20',
    genres=['r-b', 'pop'],
    image_url='https://via.placeholder.com/300?text=After+Hours',
    total_tracks=14,
    spotify_url='https://open.spotify.com/album/0VjIjW4GlUZAMYd2vXMwbU',
    popularity=92,
    total_ratings=800,
    average_rating=8.2
)
album2.artists.add(the_weeknd)

album3 = Album.objects.create(
    spotify_id='1DFixLWuPkv3KT3TZJaFVW',
    title='1989',
    release_date='2014-10-27',
    genres=['pop'],
    image_url='https://via.placeholder.com/300?text=1989',
    total_tracks=13,
    spotify_url='https://open.spotify.com/album/1DFixLWuPkv3KT3TZJaFVW',
    popularity=90,
    total_ratings=1200,
    average_rating=8.7
)
album3.artists.add(taylor)

print("✅ Örnek veriler başarıyla eklendi!")
print(f"  - {Artist.objects.count()} sanatçı")
print(f"  - {Album.objects.count()} albüm")
