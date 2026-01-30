import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';
import { useAuthStore } from '../store/authStore';
import '../styles/MyActivityPage.css';

type EntityReference<T> = number | T | null | undefined;

interface Rating {
  id: number;
  username: string;
  album?: EntityReference<AlbumData>;
  artist?: EntityReference<ArtistData>;
  track?: EntityReference<TrackData>;
  rating: number;
  created_at: string;
}

interface AlbumData {
  id: number;
  title: string;
  image_url: string | null;
  artists: Array<{ name: string }>;
}

interface ArtistData {
  id: number;
  name: string;
  image_url: string | null;
}

interface TrackData {
  id: number;
  title: string;
  image_url?: string;
  artists: Array<{ name: string }>;
}

interface RatingWithDetails {
  id: number;
  username: string;
  rating: number;
  created_at: string;
  type: 'album' | 'artist' | 'track';
  itemId: number;
  itemTitle: string;
  itemImage: string | null;
  itemArtists?: string;
}

const getEntityId = <T extends { id: number }>(entity?: EntityReference<T>): number | null => {
  if (typeof entity === 'number') {
    return entity;
  }
  return entity?.id ?? null;
};

export const MyActivityPage: React.FC = () => {
  const [ratings, setRatings] = useState<RatingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());
  const { isLoggedIn, user } = useAuthStore();

  console.log('MyActivityPage rendered - isLoggedIn:', isLoggedIn, 'user:', user);

  useEffect(() => {
    if (isLoggedIn) {
      fetchUserRatings();
    }
  }, [isLoggedIn]);

  const fetchUserRatings = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get all user ratings
      const response = await axiosInstance.get('/ratings/');
      const rawRatings = response.data;
      console.log('Raw ratings from API:', rawRatings);
      console.log('Raw ratings count:', rawRatings.length);

      // Fetch details for each rating
      const enrichedRatings: RatingWithDetails[] = [];

      for (const rating of rawRatings) {
        try {
          let ratingData: RatingWithDetails | null = null;
          console.log('Processing rating:', rating);

          const albumId = getEntityId<AlbumData>(rating.album);
          if (albumId) {
            console.log('Processing album rating - album ID:', albumId, 'original value:', rating.album);
            try {
              const albumRes = await axiosInstance.get(`/albums/${albumId}/`);
              const album = albumRes.data;
              console.log('Successfully fetched album:', album.title, 'ID:', album.id);
              ratingData = {
                id: rating.id,
                username: rating.username,
                rating: rating.rating,
                created_at: rating.created_at,
                type: 'album',
                itemId: albumId,
                itemTitle: album.title,
                itemImage: album.image_url,
                itemArtists: album.artists?.map((a: any) => a.name).join(', '),
              };
            } catch (albumErr: any) {
              console.error('Error fetching album ID', albumId, '- Status:', albumErr?.response?.status, 'Message:', albumErr?.message);
            }
          } else {
            const artistId = getEntityId<ArtistData>(rating.artist);
            if (artistId) {
            console.log('Fetching artist:', artistId);
            try {
              const artistRes = await axiosInstance.get(`/artists/${artistId}/`);
              const artist = artistRes.data;
              console.log('Artist data:', artist);
              ratingData = {
                id: rating.id,
                username: rating.username,
                rating: rating.rating,
                created_at: rating.created_at,
                type: 'artist',
                itemId: artistId,
                itemTitle: artist.name,
                itemImage: artist.image_url,
              };
            } catch (artistErr) {
              console.error('Error fetching artist:', artistId, artistErr);
            }
            } else {
              const trackId = getEntityId<TrackData>(rating.track);
              if (trackId) {
                console.log('Fetching track:', trackId);
                try {
                  const trackRes = await axiosInstance.get(`/tracks/${trackId}/`);
                  const track = trackRes.data;
                  console.log('Track data:', track);
                  ratingData = {
                    id: rating.id,
                    username: rating.username,
                    rating: rating.rating,
                    created_at: rating.created_at,
                    type: 'track',
                    itemId: trackId,
                    itemTitle: track.title,
                    itemImage: track.image_url,
                    itemArtists: track.artists?.map((a: any) => a.name).join(', '),
                  };
                } catch (trackErr) {
                  console.error('Error fetching track:', trackId, trackErr);
                }
              }
            }
          }

          if (ratingData) {
            console.log('Adding enriched rating:', ratingData.type, '-', ratingData.itemTitle);
            enrichedRatings.push(ratingData);
          } else {
            console.warn('No ratingData created for rating ID:', rating.id, 'has album:', !!rating.album, 'artist:', !!rating.artist, 'track:', !!rating.track);
          }
        } catch (err) {
          console.error('Error fetching details for rating:', err);
        }
      }

      // Sort by created_at descending (most recent first)
      enrichedRatings.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      console.log('Final enriched ratings:', enrichedRatings);
      setRatings(enrichedRatings);
    } catch (err: any) {
      console.error('Error fetching ratings:', err);
      setError(err?.response?.data?.detail || 'Failed to load ratings');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
      if (diffHours === 0) {
        const diffMins = Math.floor(diffMs / (1000 * 60));
        return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
      }
      return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    }

    if (diffDays < 7) {
      return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    }

    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const renderStarRating = (rating: number): JSX.Element => {
    const starRating = Math.round(rating / 2); // Convert 2-10 scale to 1-5
    return (
      <div className="star-display">
        {[1, 2, 3, 4, 5].map((star) => (
          <span key={star} className={`star-icon ${star <= starRating ? 'active' : ''}`}>
            ★
          </span>
        ))}
        <span className="rating-number">({starRating}/5)</span>
      </div>
    );
  };

  const handleImageError = (ratingId: number) => {
    setFailedImages((prev) => new Set(prev).add(ratingId));
  };

  if (!isLoggedIn) {
    return (
      <div className="my-activity-page">
        <div className="not-logged-in">
          <h1>My Activity</h1>
          <p>Please log in to view your ratings and activity.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="my-activity-page">
      <div className="activity-header">
        <h1>My Activity</h1>
        <p className="subtitle">Your ratings and music discoveries</p>
      </div>

      {loading && (
        <div className="loading-container">
          <p>Loading your activity...</p>
        </div>
      )}

      {error && (
        <div className="error-container">
          <p>{error}</p>
        </div>
      )}

      {!loading && ratings.length === 0 && (
        <div className="empty-state">
          <p>You haven't rated any albums, artists, or tracks yet.</p>
          <p>Start exploring and rating to see your activity here!</p>
        </div>
      )}

      {!loading && ratings.length > 0 && (
        <div className="ratings-container">
          <div className="stats-section">
            <div className="stat-card">
              <h3>{ratings.length}</h3>
              <p>Total Ratings</p>
            </div>
            <div className="stat-card">
              <h3>{ratings.filter((r) => r.type === 'album').length}</h3>
              <p>Albums Rated</p>
            </div>
            <div className="stat-card">
              <h3>{ratings.filter((r) => r.type === 'artist').length}</h3>
              <p>Artists Rated</p>
            </div>
            <div className="stat-card">
              <h3>{ratings.filter((r) => r.type === 'track').length}</h3>
              <p>Tracks Rated</p>
            </div>
          </div>

          <div className="ratings-list">
            <h2>Recent Ratings</h2>
            {ratings.map((rating) => (
              <div key={rating.id} className={`rating-item rating-${rating.type}`}>
                <div className="rating-image">
                  {rating.itemImage && !failedImages.has(rating.id) ? (
                    <img 
                      src={rating.itemImage} 
                      alt={rating.itemTitle}
                      onError={() => handleImageError(rating.id)}
                    />
                  ) : (
                    <div className="image-placeholder">
                      {rating.type === 'track' ? '♪' : (rating.itemTitle?.charAt(0).toUpperCase() ?? '?')}
                    </div>
                  )}
                </div>

                <div className="rating-content">
                  <div className="rating-type-badge">{rating.type}</div>
                  <h3>{rating.itemTitle}</h3>
                  {rating.itemArtists && <p className="rating-artists">{rating.itemArtists}</p>}
                  <p className="rating-date">{formatDate(rating.created_at)}</p>
                </div>

                <div className="rating-value">
                  {renderStarRating(rating.rating)}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
