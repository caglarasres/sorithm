from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ArtistViewSet, AlbumViewSet, TrackViewSet,
    RatingViewSet, ReviewViewSet, SavedAlbumViewSet,
    UserListViewSet, UserProfileViewSet, RegisterView, LoginView,
    RecommendationView
)

router = DefaultRouter()
router.register(r'artists', ArtistViewSet, basename='artist')
router.register(r'albums', AlbumViewSet, basename='album')
router.register(r'tracks', TrackViewSet, basename='track')
router.register(r'ratings', RatingViewSet, basename='rating')
router.register(r'reviews', ReviewViewSet, basename='review')
router.register(r'saved-albums', SavedAlbumViewSet, basename='saved-album')
router.register(r'lists', UserListViewSet, basename='user-list')
router.register(r'users', UserProfileViewSet, basename='user-profile')

urlpatterns = [
    path('', include(router.urls)),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('recommendations/', RecommendationView.as_view(), name='recommendations'),
]
