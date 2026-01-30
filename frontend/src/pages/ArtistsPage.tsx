import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';
import '../styles/ArtistsPage.css';

interface Artist {
  id?: number;
  spotify_id?: string;
  name: string;
  genres: string[];
  image_url: string | null;
  popularity: number;
  followers?: number;
  spotify_url?: string;
}

interface ArtistCategory {
  genre: string;
  artists: Artist[];
  loading: boolean;
}

interface Rating {
  id?: number;
  artist: number;
  rating: number;
  review?: string;
  created_at?: string;
}

const GENRES = ['rock', 'pop', 'jazz', 'hip-hop', 'electronic', 'classical', 'country', 'indie'];

export const ArtistsPage: React.FC = () => {
  const [trendingArtists, setTrendingArtists] = useState<Artist[]>([]);
  const [categories, setCategories] = useState<Record<string, ArtistCategory>>({});
  const [loadingTrending, setLoadingTrending] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedArtist, setSelectedArtist] = useState<Artist | null>(null);
  const [ratingValue, setRatingValue] = useState<number>(0);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());

  useEffect(() => {
    window.scrollTo(0, 0);
    // Initialize categories with loading state
    const initialCategories: Record<string, ArtistCategory> = {};
    for (const genre of GENRES) {
      initialCategories[genre] = { genre, artists: [], loading: true };
    }
    setCategories(initialCategories);
    
    loadTrendingArtists();
    loadCategoryArtists();
  }, []);

  const loadTrendingArtists = async () => {
    try {
      setLoadingTrending(true);
      setError(null);
      const response = await axiosInstance.get('/artists/trending/');
      setTrendingArtists(response.data || []);
    } catch (error: any) {
      const errorMsg = error?.response?.data?.detail || error?.message || 'Failed to fetch trending artists';
      console.error('Error loading trending artists:', errorMsg);
      setError(errorMsg);
      setTrendingArtists([]);
    } finally {
      setLoadingTrending(false);
    }
  };

  const loadCategoryArtists = async () => {
    try {
      setLoadingCategories(true);
      const newCategories: Record<string, ArtistCategory> = {};
      
      for (const genre of GENRES) {
        newCategories[genre] = { genre, artists: [], loading: true };
      }
      
      setCategories(newCategories);

      for (const genre of GENRES) {
        try {
          const response = await axiosInstance.get(`/artists/by_genre/`, {
            params: { genre }
          });
          newCategories[genre].artists = response.data;
        } catch (error) {
          console.error(`Error loading ${genre} artists:`, error);
        } finally {
          newCategories[genre].loading = false;
          setCategories({ ...newCategories });
        }
      }
    } finally {
      setLoadingCategories(false);
    }
  };

  const handleRatingSubmit = async (rating: number) => {
    if (!selectedArtist?.id) return;

    setIsSubmittingRating(true);
    try {
      // Convert 1-5 stars to 2-10 scale for database
      const databaseRating = rating * 2;

      const response = await axiosInstance.post('/ratings/', {
        artist: selectedArtist.id,
        rating: databaseRating,
      });

      setRatingValue(rating);
      console.log('Rating submitted:', response.data);
    } catch (error: any) {
      console.error('Error submitting rating:', error);
      const errorMsg = error?.response?.data?.detail || error?.message || 'Failed to submit rating';
      alert(`${errorMsg}. Make sure you are logged in.`);
    } finally {
      setIsSubmittingRating(false);
    }
  };

  const ArtistCard: React.FC<{ artist: Artist }> = ({ artist }) => {
    const [imageError, setImageError] = React.useState(false);

    return (
      <div 
        className="artist-card-netflix"
        onClick={() => {
          setSelectedArtist(artist);
          setRatingValue(0);
          setHoveredRating(0);
        }}
      >
        {artist.image_url && !imageError ? (
          <img 
            src={artist.image_url} 
            alt={artist.name} 
            className="artist-card-image"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="artist-card-placeholder">
            <div className="placeholder-initial">{artist.name.charAt(0).toUpperCase()}</div>
          </div>
        )}
        <h4 className="artist-card-title">{artist.name}</h4>
        <p className="artist-card-genres">
          {Array.isArray(artist.genres) 
            ? artist.genres.slice(0, 2).join(', ')
            : 'Unknown'}
        </p>
      </div>
    );
  };

  return (
    <div className="artists-page">
      {error && <div style={{ color: '#ff6b6b', padding: '1rem', margin: '1rem' }}>{error}</div>}
      
      {/* Trending Section */}
      <section className="trending-section">
        <h2 className="section-title">Trending Artists</h2>
        {loadingTrending ? (
          <p>Loading trending artists...</p>
        ) : trendingArtists.length > 0 ? (
          <div className="artists-carousel">
            {trendingArtists.map((artist, index) => (
              <ArtistCard key={index} artist={artist} />
            ))}
          </div>
        ) : (
          <p>No trending artists available</p>
        )}
      </section>

      {/* Category Sections */}
      {GENRES.map((genre) => {
        const category = categories[genre];
        if (!category) return null;

        return (
          <section key={genre} className="genre-section">
            <h2 className="section-title">
              {genre.charAt(0).toUpperCase() + genre.slice(1)} Artists
            </h2>
            {category.loading ? (
              <p>Loading {genre} artists...</p>
            ) : category.artists.length > 0 ? (
              <div className="artists-carousel">
                {category.artists.map((artist, index) => (
                  <ArtistCard key={index} artist={artist} />
                ))}
              </div>
            ) : (
              <p>No artists found for {genre}</p>
            )}
          </section>
        );
      })}

      {/* Artist Detail Modal */}
      {selectedArtist && (
        <div className="modal-overlay" onClick={() => setSelectedArtist(null)}>
          <div className="artist-detail-modal" onClick={(e) => e.stopPropagation()}>
            <button 
              className="modal-close" 
              onClick={() => setSelectedArtist(null)}
              aria-label="Close modal"
            >
              ✕
            </button>

            <div className="modal-left">
              {selectedArtist.image_url && !failedImages.has(selectedArtist.id || 0) ? (
                <img 
                  src={selectedArtist.image_url} 
                  alt={selectedArtist.name}
                  className="modal-artist-image"
                  onError={() => setFailedImages(prev => new Set(prev).add(selectedArtist.id || 0))}
                />
              ) : (
                <div className="artist-card-placeholder modal-placeholder">
                  <div className="placeholder-initial" style={{ fontSize: '4rem' }}>
                    {selectedArtist.name.charAt(0).toUpperCase()}
                  </div>
                </div>
              )}
            </div>

            <div className="modal-right">
              <h2>{selectedArtist.name}</h2>
              <div className="artist-genres-detail">
                {Array.isArray(selectedArtist.genres) && selectedArtist.genres.length > 0 && (
                  <p>{selectedArtist.genres.join(', ')}</p>
                )}
              </div>

              <div className="artist-meta">
                <span>Popularity: {selectedArtist.popularity || 0}%</span>
                {selectedArtist.followers && (
                  <span>Followers: {(selectedArtist.followers / 1000000).toFixed(1)}M</span>
                )}
              </div>

              <div className="star-rating">
                <h3>Rate this artist</h3>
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
                {selectedArtist.spotify_url && (
                  <a 
                    href={selectedArtist.spotify_url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="spotify-btn"
                  >
                    Open in Spotify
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
