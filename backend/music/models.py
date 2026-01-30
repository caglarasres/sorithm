from django.db import models
from django.contrib.auth.models import User
from django.core.validators import MinValueValidator, MaxValueValidator

class Artist(models.Model):
    """Spotify Artist Model"""
    spotify_id = models.CharField(max_length=100, unique=True)
    name = models.CharField(max_length=255)
    genres = models.JSONField(default=list)  # List of genre strings
    popularity = models.IntegerField(default=0)
    image_url = models.URLField(blank=True, null=True)
    spotify_url = models.URLField(blank=True, null=True)
    followers = models.IntegerField(default=0)
    
    # User interactions
    total_ratings = models.IntegerField(default=0)
    average_rating = models.FloatField(default=0.0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-popularity']

    def __str__(self):
        return self.name


class Album(models.Model):
    """Spotify Album Model"""
    spotify_id = models.CharField(max_length=100, unique=True)
    title = models.CharField(max_length=255)
    artists = models.ManyToManyField(Artist, related_name='albums')
    release_date = models.DateField()
    genres = models.JSONField(default=list)  # List of genre strings
    image_url = models.URLField()
    cover_image_small = models.URLField(blank=True, null=True)
    total_tracks = models.IntegerField(default=0)
    spotify_url = models.URLField()
    popularity = models.IntegerField(default=0)
    
    # User interactions
    total_ratings = models.IntegerField(default=0)
    average_rating = models.FloatField(default=0.0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-release_date']

    def __str__(self):
        return self.title


class Track(models.Model):
    """Spotify Track Model"""
    spotify_id = models.CharField(max_length=100, unique=True)
    album = models.ForeignKey(Album, on_delete=models.CASCADE, related_name='tracks')
    title = models.CharField(max_length=255)
    artists = models.ManyToManyField(Artist, related_name='tracks')
    duration_ms = models.IntegerField()
    preview_url = models.URLField(blank=True, null=True)
    track_number = models.IntegerField()
    explicit = models.BooleanField(default=False)
    spotify_url = models.URLField()
    image_url = models.URLField(blank=True, null=True)
    popularity = models.IntegerField(default=0)
    genre = models.CharField(max_length=100, default='')
    
    # User interactions
    total_ratings = models.IntegerField(default=0)
    average_rating = models.FloatField(default=0.0)

    class Meta:
        ordering = ['track_number']

    def __str__(self):
        return self.title


class UserProfile(models.Model):
    """Extended user profile"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    bio = models.TextField(blank=True)
    profile_image = models.ImageField(upload_to='profiles/', blank=True, null=True)
    followers = models.ManyToManyField('self', symmetrical=False, related_name='following')
    
    # Music Preferences
    favorite_genres = models.JSONField(default=list)  # ["rock", "jazz", "pop"]
    favorite_artists = models.JSONField(default=list)  # List of artist spotify_ids
    music_moods = models.JSONField(default=list)  # ["energetic", "chill", "sad", "happy"]
    music_decades = models.JSONField(default=list)  # ["2020s", "2010s", "2000s"]
    music_types = models.JSONField(default=list)  # ["acoustic", "electronic", "experimental"]
    
    # Preference weights (for recommendations)
    genre_importance = models.FloatField(default=0.5)  # 0-1
    mood_importance = models.FloatField(default=0.3)  # 0-1
    artist_importance = models.FloatField(default=0.2)  # 0-1
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username}'s profile"


class Rating(models.Model):
    """Rating for Album, Artist, or Track by User"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ratings')
    album = models.ForeignKey(Album, on_delete=models.CASCADE, related_name='user_ratings', null=True, blank=True)
    artist = models.ForeignKey(Artist, on_delete=models.CASCADE, related_name='user_ratings', null=True, blank=True)
    track = models.ForeignKey(Track, on_delete=models.CASCADE, related_name='user_ratings', null=True, blank=True)
    rating = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(10)])
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        if self.album:
            return f"{self.user.username} rated album {self.album.title} - {self.rating}/10"
        elif self.artist:
            return f"{self.user.username} rated artist {self.artist.name} - {self.rating}/10"
        elif self.track:
            return f"{self.user.username} rated track {self.track.title} - {self.rating}/10"
        return f"{self.user.username} rating - {self.rating}/10"


class Review(models.Model):
    """Album Review by User"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='album_reviews')
    album = models.ForeignKey(Album, on_delete=models.CASCADE, related_name='reviews')
    title = models.CharField(max_length=255)
    content = models.TextField()
    rating = models.IntegerField(validators=[MinValueValidator(1), MaxValueValidator(10)], null=True, blank=True)
    likes = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user', 'album')
        ordering = ['-created_at']

    def __str__(self):
        return f"Review of {self.album.title} by {self.user.username}"


class SavedAlbum(models.Model):
    """User's Saved Album (Like/Bookmark)"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='saved_albums')
    album = models.ForeignKey(Album, on_delete=models.CASCADE, related_name='saved_by')
    list_name = models.CharField(max_length=100, default='Favorites')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'album')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.username} saved {self.album.title}"


class UserList(models.Model):
    """User-Created List (like Letterboxd lists)"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='music_lists')
    name = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    albums = models.ManyToManyField(Album, related_name='in_lists')
    is_public = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.name} by {self.user.username}"
