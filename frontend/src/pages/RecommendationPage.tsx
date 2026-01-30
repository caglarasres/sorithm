import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosInstance';
import { useAuthStore } from '../store/authStore';
import '../styles/RecommendationPage.css';

interface Preference {
  favorite_genres: string[];
  disliked_genres: string[];
  artist_importance: number;
}

interface TasteProfile {
  top_genres: string[];
  listening_moods: string[];
  rating_style: string;
  total_ratings: number;
  average_rating: number;
  favorite_artists: string[];
}

interface Recommendation {
  title: string;
  type: 'album' | 'artist' | 'track';
  artists: string[];
  reason: string;
  rating: number;
  image_url?: string;
  spotify_url?: string;
  genres?: string[];
  popularity?: number;
}

interface RecommendationData {
  user: string;
  preferences: Preference;
  taste_profile?: TasteProfile;
  recommendations: Recommendation[];
  summary?: string;
  rec_type?: string;
  total_count?: number;
}

export const RecommendationPage: React.FC = () => {
  const [recommendations, setRecommendations] = useState<RecommendationData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [count, setCount] = useState(5);
  const [typeFilter, setTypeFilter] = useState<'all' | 'album' | 'artist' | 'track'>('all');
  const { isLoggedIn } = useAuthStore();
  
  // Modal state
  const [selectedItem, setSelectedItem] = useState<Recommendation | null>(null);
  const [ratingValue, setRatingValue] = useState<number>(0);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());

  const fetchRecommendations = async () => {
    if (!isLoggedIn) {
      setError('Please log in to get recommendations');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axiosInstance.get('/recommendations/', {
        params: { 
          count,
          type: typeFilter  // Send type to backend
        }
      });
      setRecommendations(response.data);
    } catch (err: any) {
      console.error('Error fetching recommendations:', err);
      const errorMsg = err?.response?.data?.detail || 'Failed to load recommendations';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      fetchRecommendations();
    }
  }, [isLoggedIn]);

  const getRoleColor = (type: string): string => {
    switch (type) {
      case 'album':
        return '#79204f';
      case 'artist':
        return '#286471';
      case 'track':
        return '#5f2907';
      default:
        return '#372b3b';
    }
  };

  const getTypeLabel = (type: string): string => {
    switch (type) {
      case 'album':
        return 'A';
      case 'artist':
        return 'R';
      case 'track':
        return 'T';
      default:
        return 'M';
    }
  };

  const handleItemClick = (item: Recommendation) => {
    setSelectedItem(item);
    setRatingValue(0);
    setHoveredRating(0);
  };

  const handleModalClose = () => {
    setSelectedItem(null);
    setRatingValue(0);
    setHoveredRating(0);
  };

  const handleRatingSubmit = async (rating: number) => {
    // For AI recommendations, we just show the rating visually
    // Since these items may not be in our database
    setRatingValue(rating);
    setIsSubmittingRating(false);
  };

  if (!isLoggedIn) {
    return (
      <div className="recommendation-page">
        <div className="not-logged-in">
          <h1>AI Music Recommendations</h1>
          <p>Please log in to get personalized recommendations based on your taste.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="recommendation-page">
      <div className="recommendation-header">
        <h1>Recommendations</h1>
        <p className="subtitle">Personalized picks based on your taste</p>
      </div>

      <div className="recommendation-controls">
        <div className="control-group">
          <label>Filter by type:</label>
          <div className="type-filter-buttons">
            <button
              className={`type-btn ${typeFilter === 'all' ? 'active' : ''}`}
              onClick={() => setTypeFilter('all')}
            >
              All
            </button>
            <button
              className={`type-btn ${typeFilter === 'album' ? 'active' : ''}`}
              onClick={() => setTypeFilter('album')}
            >
              Albums
            </button>
            <button
              className={`type-btn ${typeFilter === 'artist' ? 'active' : ''}`}
              onClick={() => setTypeFilter('artist')}
            >
              Artists
            </button>
            <button
              className={`type-btn ${typeFilter === 'track' ? 'active' : ''}`}
              onClick={() => setTypeFilter('track')}
            >
              Tracks
            </button>
          </div>
        </div>

        <div className="control-group">
          <label htmlFor="count">Number of recommendations:</label>
          <select
            id="count"
            value={count}
            onChange={(e) => setCount(parseInt(e.target.value))}
            disabled={loading}
          >
            <option value={3}>3 recommendations</option>
            <option value={4}>4 recommendations</option>
            <option value={5}>5 recommendations</option>
            <option value={6}>6 recommendations</option>
            <option value={7}>7 recommendations</option>
            <option value={8}>8 recommendations</option>
            <option value={9}>9 recommendations</option>
            <option value={10}>10 recommendations</option>
          </select>
        </div>
        <button
          className="refresh-button"
          onClick={fetchRecommendations}
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Get Recommendations'}
        </button>
      </div>

      {error && (
        <div className="error-container">
          <p>{error}</p>
        </div>
      )}

      {loading && (
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Generating recommendations...</p>
        </div>
      )}

      {!loading && recommendations && recommendations.recommendations.length > 0 && (
        <div className="recommendations-content">
          {/* Taste Profile Section */}
          {recommendations.taste_profile && (
            <div className="taste-profile-section">
              <h3>Your Music Profile</h3>
              <div className="taste-profile-grid">
                {recommendations.taste_profile.listening_moods && recommendations.taste_profile.listening_moods.length > 0 && (
                  <div className="profile-card mood-card">
                    <div className="profile-icon"></div>
                    <h4>Listening Mood</h4>
                    <div className="mood-tags">
                      {recommendations.taste_profile.listening_moods.map((mood, i) => (
                        <span key={i} className="mood-tag">{mood}</span>
                      ))}
                    </div>
                  </div>
                )}
                
                {recommendations.taste_profile.top_genres && recommendations.taste_profile.top_genres.length > 0 && (
                  <div className="profile-card genres-card">
                    <div className="profile-icon"></div>
                    <h4>Top Genres</h4>
                    <div className="genre-tags">
                      {recommendations.taste_profile.top_genres.map((genre, i) => (
                        <span key={i} className="genre-tag">{genre}</span>
                      ))}
                    </div>
                  </div>
                )}

                {recommendations.taste_profile.favorite_artists && recommendations.taste_profile.favorite_artists.length > 0 && (
                  <div className="profile-card artists-card">
                    <div className="profile-icon"></div>
                    <h4>Favorite Artists</h4>
                    <div className="artist-tags">
                      {recommendations.taste_profile.favorite_artists.map((artist, i) => (
                        <span key={i} className="artist-tag">{artist}</span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="profile-card stats-card">
                  <div className="profile-icon"></div>
                  <h4>Stats</h4>
                  <div className="stats-info">
                    <p><strong>{recommendations.taste_profile.total_ratings}</strong> ratings</p>
                    <p>Avg score: <strong>{recommendations.taste_profile.average_rating}/10</strong></p>
                    <p className="rating-style">{recommendations.taste_profile.rating_style}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Legacy preferences (fallback) */}
          {!recommendations.taste_profile && recommendations.preferences && (
            <div className="preferences-summary">
              <h3>Your Music Profile</h3>
              <div className="preferences-grid">
                {recommendations.preferences.favorite_genres.length > 0 && (
                  <div className="preference-item">
                    <h4>Favorite Genres</h4>
                    <div className="genres-list">
                      {recommendations.preferences.favorite_genres.map((genre) => (
                        <span key={genre} className="genre-tag">
                          {genre}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {recommendations.preferences.disliked_genres.length > 0 && (
                  <div className="preference-item">
                    <h4>Disliked Genres</h4>
                    <div className="genres-list disliked">
                      {recommendations.preferences.disliked_genres.map((genre) => (
                        <span key={genre} className="genre-tag disliked-tag">
                          {genre}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <div className="preference-item">
                  <h4>Artist Importance</h4>
                  <div className="importance-bar">
                    <div
                      className="importance-fill"
                      style={{
                        width: `${(recommendations.preferences.artist_importance / 10) * 100}%`
                      }}
                    ></div>
                    <span className="importance-value">
                      {recommendations.preferences.artist_importance}/10
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {recommendations.summary && (
            <div className="summary-section">
              <div className="summary-text" style={{ whiteSpace: 'pre-line' }}>{recommendations.summary}</div>
            </div>
          )}

          <div className="recommendations-list">
            <h2>Recommended for You {typeFilter !== 'all' && `(${typeFilter}s only)`}</h2>
            <div className="recommendations-grid">
              {recommendations.recommendations.map((rec, index) => (
                <div 
                  key={index} 
                  className={`recommendation-card recommendation-${rec.type}`}
                  onClick={() => handleItemClick(rec)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="rec-image-container">
                    {rec.image_url && !failedImages.has(`rec-${index}`) ? (
                      <img 
                        src={rec.image_url} 
                        alt={rec.title}
                        className="rec-image"
                        onError={() => setFailedImages(prev => new Set(prev).add(`rec-${index}`))}
                      />
                    ) : (
                      <div className="rec-image-placeholder">
                        {getTypeLabel(rec.type)}
                      </div>
                    )}
                    <div className="rec-type-badge" style={{ backgroundColor: getRoleColor(rec.type) }}>
                      {rec.type}
                    </div>
                  </div>

                  <div className="rec-content">
                    <h3 className="rec-title">{rec.title}</h3>

                    {rec.artists && rec.artists.length > 0 && (
                      <p className="rec-artists">
                        {Array.isArray(rec.artists)
                          ? rec.artists.join(', ')
                          : rec.artists}
                      </p>
                    )}

                    <p className="rec-reason">{rec.reason}</p>

                    <div className="rec-rating">
                      <div className="rating-stars">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span
                            key={star}
                            className={`star ${star <= Math.round(rec.rating / 2) ? 'filled' : ''}`}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                      <span className="rating-value">{(rec.rating / 2).toFixed(1)}/5</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {!loading && recommendations && recommendations.recommendations.length === 0 && (
        <div className="empty-state">
          <p>Could not generate recommendations at this time.</p>
          <p>Try rating more albums, artists, or tracks to get better recommendations!</p>
        </div>
      )}

      {/* Detail Modal */}
      {selectedItem && (
        <div className="modal-overlay" onClick={handleModalClose}>
          <div className={`detail-modal modal-${selectedItem.type}`} onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={handleModalClose}>×</button>
            
            <div className="modal-left">
              {selectedItem.image_url && !failedImages.has(selectedItem.title) ? (
                <img 
                  src={selectedItem.image_url} 
                  alt={selectedItem.title}
                  className="modal-image"
                  onError={() => setFailedImages(prev => new Set(prev).add(selectedItem.title))}
                />
              ) : (
                <div className="modal-placeholder">
                  <span style={{ fontSize: '3rem', color: '#372b3b', fontWeight: 700 }}>{getTypeLabel(selectedItem.type)}</span>
                </div>
              )}
            </div>

            <div className="modal-right">
              <div className="modal-type-badge" style={{ backgroundColor: getRoleColor(selectedItem.type) }}>
                {selectedItem.type}
              </div>
              
              <h2>{selectedItem.title}</h2>
              
              {selectedItem.artists && selectedItem.artists.length > 0 && (
                <p className="modal-artist">
                  {Array.isArray(selectedItem.artists) 
                    ? selectedItem.artists.join(', ') 
                    : selectedItem.artists}
                </p>
              )}

              <div className="modal-reason">
                <p>{selectedItem.reason}</p>
              </div>

              <div className="modal-meta">
                {selectedItem.rating !== undefined && (
                  <span>Match Score: {selectedItem.rating}/10</span>
                )}
              </div>

              {selectedItem.genres && selectedItem.genres.length > 0 && (
                <div className="modal-genres">
                  {selectedItem.genres.slice(0, 5).map((genre, i) => (
                    <span key={i} className="genre-tag">{genre}</span>
                  ))}
                </div>
              )}

              <div className="star-rating">
                <h3>Rate this {selectedItem.type}</h3>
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
                {selectedItem.spotify_url && (
                  <a 
                    href={selectedItem.spotify_url} 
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
