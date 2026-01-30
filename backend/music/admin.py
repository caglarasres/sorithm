from django.contrib import admin
from .models import Artist, Album, Track, UserProfile, Rating, Review, SavedAlbum, UserList

@admin.register(Artist)
class ArtistAdmin(admin.ModelAdmin):
    list_display = ('name', 'popularity', 'followers')
    search_fields = ('name',)
    list_filter = ('popularity',)

@admin.register(Album)
class AlbumAdmin(admin.ModelAdmin):
    list_display = ('title', 'release_date', 'popularity', 'average_rating', 'total_ratings')
    search_fields = ('title',)
    list_filter = ('popularity', 'release_date')
    filter_horizontal = ('artists',)

@admin.register(Track)
class TrackAdmin(admin.ModelAdmin):
    list_display = ('title', 'album', 'track_number')
    search_fields = ('title',)
    list_filter = ('album',)
    filter_horizontal = ('artists',)

@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'created_at')
    search_fields = ('user__username',)

@admin.register(Rating)
class RatingAdmin(admin.ModelAdmin):
    list_display = ('user', 'album', 'rating', 'created_at')
    search_fields = ('user__username', 'album__title')
    list_filter = ('rating', 'created_at')

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('user', 'album', 'title', 'rating', 'created_at')
    search_fields = ('user__username', 'album__title', 'title')
    list_filter = ('rating', 'created_at')

@admin.register(SavedAlbum)
class SavedAlbumAdmin(admin.ModelAdmin):
    list_display = ('user', 'album', 'list_name', 'created_at')
    search_fields = ('user__username', 'album__title')
    list_filter = ('list_name',)

@admin.register(UserList)
class UserListAdmin(admin.ModelAdmin):
    list_display = ('name', 'user', 'is_public', 'created_at')
    search_fields = ('name', 'user__username')
    list_filter = ('is_public', 'created_at')
    filter_horizontal = ('albums',)
