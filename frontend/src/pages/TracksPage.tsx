import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';
import '../styles/TracksPage.css';

interface Track {
  id?: number;
  spotify_id?: string;
  title: string;
  artists: Array<{ name: string }>;
  album?: string;
  duration_ms?: number;
  popularity: number;
  spotify_url?: string;
  image_url?: string;
}

interface TrackCategory {
  genre: string;
  tracks: Track[];
  loading: boolean;
}

const GENRES = ['rock', 'pop', 'jazz', 'hip-hop', 'electronic', 'classical', 'country', 'indie'];

export const TracksPage: React.FC = () => {
  const [trendingTracks, setTrendingTracks] = useState<Track[]>([]);
  const [categories, setCategories] = useState<Record<string, TrackCategory>>({});
  const [loadingTrending, setLoadingTrending] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [ratingValue, setRatingValue] = useState<number>(0);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());

  useEffect(() => {
    window.scrollTo(0, 0);
    // Initialize categories with loading state
    const initialCategories: Record<string, TrackCategory> = {};
    for (const genre of GENRES) {
      initialCategories[genre] = { genre, tracks: [], loading: true };
    }
    setCategories(initialCategories);
    
    loadTrendingTracks();
    loadCategoryTracks();
  }, []);

  const loadTrendingTracks = async () => {
    try {
      setLoadingTrending(true);
      setError(null);
      const response = await axiosInstance.get('/tracks/trending/');
      setTrendingTracks(response.data || []);
    } catch (error: any) {
      const errorMsg = error?.response?.data?.detail || error?.message || 'Failed to fetch trending tracks';
      console.error('Error loading trending tracks:', errorMsg);
      setError(errorMsg);
      setTrendingTracks([]);
    } finally {
      setLoadingTrending(false);
    }
  };

  const loadCategoryTracks = async () => {
    try {
      setLoadingCategories(true);
      const newCategories: Record<string, TrackCategory> = {};
      
      for (const genre of GENRES) {
        newCategories[genre] = { genre, tracks: [], loading: true };
      }
      
      setCategories(newCategories);

      for (const genre of GENRES) {
        try {
          const response = await axiosInstance.get(`/tracks/by_genre/`, {
            params: { genre }
          });
          newCategories[genre].tracks = response.data;
        } catch (error) {
          console.error(`Error loading ${genre} tracks:`, error);
        } finally {
          newCategories[genre].loading = false;
          setCategories({ ...newCategories });
        }
      }
    } finally {
      setLoadingCategories(false);
    }
  };

  const formatDuration = (ms?: number): string => {
    if (!ms) return '0:00';
    const seconds = Math.floor(ms / 1000);
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const handleRatingSubmit = async (rating: number) => {
    if (!selectedTrack?.id) return;
    
    setIsSubmittingRating(true);
    
    try {
      await axiosInstance.post('/ratings/', {
        track: selectedTrack.id,
        rating: rating * 2, // Convert 1-5 to 2-10
      });
      
      setRatingValue(rating);
    } catch (error: any) {
      const errorMsg = error?.response?.data?.detail || error?.message || 'Failed to submit rating';
      alert(`${errorMsg}. Make sure you are logged in.`);
      console.error('Error submitting rating:', error);
    } finally {
      setIsSubmittingRating(false);
    }
  };

  const handleModalClose = () => {
    setSelectedTrack(null);
    setRatingValue(0);
    setHoveredRating(0);
  };

  const TrackCard: React.FC<{ track: Track }> = ({ track }) => {
    const [imageError, setImageError] = React.useState(false);
    
    return (
      <div 
        className="track-card-netflix"
        onClick={() => {
          setSelectedTrack(track);
          setRatingValue(0);
          setHoveredRating(0);
        }}
      >
        {track.image_url && !imageError ? (
          <img 
            src={track.image_url} 
            alt={track.title} 
            className="track-card-image"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="track-card-placeholder">♪</div>
        )}
        <div className="track-card-title">{track.title}</div>
        <div className="track-card-artist">
          {track.artists && track.artists.length > 0 
            ? track.artists.map(a => a.name).join(', ')
            : 'Unknown Artist'}
        </div>
      </div>
    );
  };

  return (
    <div className="tracks-page">
      {error && <div style={{ color: '#ff6b6b', padding: '1rem', margin: '1rem' }}>{error}</div>}
      
      {/* Trending Section */}
      <section className="trending-section">
        <h2 className="section-title">Trending Tracks</h2>
        {loadingTrending ? (
          <p className="loading">Loading trending tracks...</p>
        ) : trendingTracks.length > 0 ? (
          <div className="tracks-carousel">
            {trendingTracks.map((track, index) => (
              <TrackCard key={index} track={track} />
            ))}
          </div>
        ) : (
          <p className="loading">No trending tracks available</p>
        )}
      </section>

      {/* Category Sections */}
      {GENRES.map((genre) => {
        const category = categories[genre];
        if (!category) return null;

        return (
          <section key={genre} className="genre-section">
            <h2 className="section-title">
              {genre.charAt(0).toUpperCase() + genre.slice(1)} Tracks
            </h2>
            {category.loading ? (
              <p className="loading">Loading {genre} tracks...</p>
            ) : category.tracks.length > 0 ? (
              <div className="tracks-carousel">
                {category.tracks.map((track, index) => (
                  <TrackCard key={index} track={track} />
                ))}
              </div>
            ) : (
              <p className="loading">No tracks found for {genre}</p>
            )}
          </section>
        );
      })}

      {/* Track Detail Modal */}
      {selectedTrack && (
        <div className="modal-overlay" onClick={handleModalClose}>
          <div className="track-detail-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={handleModalClose}>×</button>
            
            <div className="modal-left">
              {selectedTrack.image_url && !failedImages.has(selectedTrack.id || 0) ? (
                <img 
                  src={selectedTrack.image_url} 
                  alt={selectedTrack.title}
                  className="modal-track-image"
                  onError={() => setFailedImages(prev => new Set(prev).add(selectedTrack.id || 0))}
                />
              ) : (
                <div className="modal-track-placeholder">♪</div>
              )}
            </div>

            <div className="modal-right">
              <h2>{selectedTrack.title}</h2>
              <p className="modal-artist">
                {selectedTrack.artists && selectedTrack.artists.length > 0 
                  ? selectedTrack.artists.map(a => a.name).join(', ')
                  : 'Unknown Artist'}
              </p>
              
              <div className="track-meta">
                {selectedTrack.album && <span>{selectedTrack.album}</span>}
                <span>{formatDuration(selectedTrack.duration_ms)}</span>
                {selectedTrack.popularity && <span>★ {selectedTrack.popularity}</span>}
              </div>

              <div className="track-description">
                <p>Rate this track and help us personalize your experience.</p>
              </div>

              <div className="star-rating">
                <h3>Your Rating</h3>
                <div className="stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      className={`star ${ratingValue >= star || hoveredRating >= star ? 'active' : ''}`}
                      onClick={() => handleRatingSubmit(star)}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                      disabled={isSubmittingRating}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div className="modal-buttons">
                {selectedTrack.spotify_url && (
                  <a 
                    href={selectedTrack.spotify_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="spotify-btn"
                  >
                    Open on Spotify
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
