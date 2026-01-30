import React, { useState, useEffect } from 'react';
import axios from 'axios';
import axiosInstance from '../api/axiosInstance';
import '../styles/AlbumPage.css';

interface Album {
  id?: number;
  spotify_id: string;
  title: string;
  artists: Array<{ name: string }>;
  image_url: string | null;
  release_date: string;
  genres: string[];
  spotify_url: string;
  popularity: number;
  average_rating?: number;
  total_ratings?: number;
  total_tracks?: number;
}

interface GenreSection {
  name: string;
  albums: Album[];
  loading: boolean;
  error: string | null;
}

const GENRES = ['rock', 'pop', 'hip-hop', 'jazz', 'electronic', 'indie', 'alternative', 'country'];

export default function AlbumPage() {
  const [trendingAlbums, setTrendingAlbums] = useState<Album[]>([]);
  const [trendingLoading, setTrendingLoading] = useState(true);
  const [trendingError, setTrendingError] = useState<string | null>(null);
  
  const [genreSections, setGenreSections] = useState<Record<string, GenreSection>>({});
  
  // Detail Modal State
  const [selectedAlbum, setSelectedAlbum] = useState<Album | null>(null);
  const [ratingValue, setRatingValue] = useState<number>(0);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  const [failedImages, setFailedImages] = useState<Set<number>>(new Set());

  // Fetch trending albums
  useEffect(() => {
    window.scrollTo(0, 0);
    
    const fetchTrending = async () => {
      try {
        setTrendingLoading(true);
        const response = await axios.get('http://localhost:8000/api/albums/trending/');
        setTrendingAlbums(response.data);
        setTrendingError(null);
      } catch (error) {
        console.error('Trending fetch error:', error);
        setTrendingError('Failed to fetch trending albums');
      } finally {
        setTrendingLoading(false);
      }
    };

    fetchTrending();
  }, []);

  // Fetch albums by genre
  useEffect(() => {
    GENRES.forEach(genre => {
      const fetchByGenre = async () => {
        try {
          const response = await axios.get(
            `http://localhost:8000/api/albums/by_genre/?genre=${genre}`
          );
          setGenreSections(prev => ({
            ...prev,
            [genre]: {
              name: genre.charAt(0).toUpperCase() + genre.slice(1),
              albums: response.data,
              loading: false,
              error: null
            }
          }));
        } catch (error) {
          console.error(`Genre ${genre} fetch error:`, error);
          setGenreSections(prev => ({
            ...prev,
            [genre]: {
              name: genre.charAt(0).toUpperCase() + genre.slice(1),
              albums: [],
              loading: false,
              error: 'Failed to fetch'
            }
          }));
        }
      };

      fetchByGenre();
    });
  }, []);

  const handleRatingSubmit = async (rating: number) => {
    if (!selectedAlbum || !selectedAlbum.id) return;
    
    try {
      setIsSubmittingRating(true);
      
      await axiosInstance.post(
        '/ratings/',
        {
          album: selectedAlbum.id,
          rating: rating * 2 // Convert 1-5 to 2-10 scale
        }
      );
      
      // Update album rating display
      setGenreSections(prev => {
        const updated = { ...prev };
        Object.keys(updated).forEach(genre => {
          updated[genre].albums = updated[genre].albums.map(a => {
            if (a.id === selectedAlbum.id) {
              return {
                ...a,
                average_rating: rating * 2,
                total_ratings: (a.total_ratings || 0) + 1
              };
            }
            return a;
          });
        });
        return updated;
      });
      
      setTrendingAlbums(prev => prev.map(a => {
        if (a.id === selectedAlbum.id) {
          return {
            ...a,
            average_rating: rating * 2,
            total_ratings: (a.total_ratings || 0) + 1
          };
        }
        return a;
      }));
      
      setRatingValue(rating);
    } catch (error) {
      console.error('Error submitting rating:', error);
      if (error instanceof Error && !error.message.includes('401')) {
        alert('Failed to submit rating. Make sure you are logged in.');
      }
    } finally {
      setIsSubmittingRating(false);
    }
  };

  const AlbumCard = ({ album }: { album: Album }) => (
    <div 
      className="album-card-netflix"
      onClick={() => {
        setSelectedAlbum(album);
        setRatingValue(0);
        setHoveredRating(0);
      }}
    >
      {album.image_url && !failedImages.has(album.id || 0) ? (
        <img 
          src={album.image_url} 
          alt={album.title} 
          className="album-card-image"
          onError={() => setFailedImages(prev => new Set(prev).add(album.id || 0))}
        />
      ) : (
        <div className="album-card-placeholder">🎵 {album.title}</div>
      )}
      <div className="album-card-title">{album.title}</div>
      <div className="album-card-artist">
        {album.artists.map(a => a.name).join(', ')}
      </div>
    </div>
  );

  return (
    <div className="album-page">
      {/* Album Detail Modal */}
      {selectedAlbum && (
        <div className="modal-overlay" onClick={() => setSelectedAlbum(null)}>
          <div className="album-detail-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedAlbum(null)}>✕</button>
            
            <div className="modal-left">
              {selectedAlbum.image_url && !failedImages.has(selectedAlbum.id || 0) ? (
                <img 
                  src={selectedAlbum.image_url} 
                  alt={selectedAlbum.title} 
                  className="modal-album-image"
                  onError={() => setFailedImages(prev => new Set(prev).add(selectedAlbum.id || 0))}
                />
              ) : (
                <div className="modal-album-placeholder">
                  <div className="placeholder-icon">🎵</div>
                  <div className="placeholder-text">{selectedAlbum.title}</div>
                </div>
              )}
            </div>
            
            <div className="modal-right">
              <h2>{selectedAlbum.title}</h2>
              <p className="modal-artist">
                {selectedAlbum.artists.map(a => a.name).join(', ')}
              </p>
              
              <div className="album-meta">
                <span>{new Date(selectedAlbum.release_date).getFullYear()}</span>
                <span>•</span>
                <span>{selectedAlbum.genres.join(', ')}</span>
                <span>•</span>
                <span>{selectedAlbum.total_tracks} tracks</span>
              </div>
              
              <div className="album-description">
                <p>Popularity: {selectedAlbum.popularity}/100</p>
                {selectedAlbum.total_ratings && selectedAlbum.total_ratings > 0 && (
                  <p>Rating: {(selectedAlbum.average_rating || 0) / 2}/5 ({selectedAlbum.total_ratings} ratings)</p>
                )}
              </div>
              
              <div className="star-rating">
                <h3>Rate this album</h3>
                <div className="stars">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      className={`star ${star <= (hoveredRating || ratingValue) ? 'active' : ''}`}
                      onClick={() => {
                        setRatingValue(star);
                        handleRatingSubmit(star);
                      }}
                      onMouseEnter={() => setHoveredRating(star)}
                      onMouseLeave={() => setHoveredRating(0)}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              
              <div className="modal-buttons">
                <a 
                  href={selectedAlbum.spotify_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="spotify-btn"
                >
                  Open with Spotify
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Trending Section */}
      <section className="trending-section">
        <h2 className="section-title">🔥 Trending Now</h2>
        {trendingLoading ? (
          <div className="loading">Loading trending albums...</div>
        ) : trendingError ? (
          <div className="error">{trendingError}</div>
        ) : (
          <div className="albums-carousel">
            {trendingAlbums.map(album => (
              <AlbumCard key={album.spotify_id} album={album} />
            ))}
          </div>
        )}
      </section>

      {/* Genre Sections */}
      {GENRES.map(genre => (
        <section key={genre} className="genre-section">
          <h2 className="section-title">
            {genreSections[genre]?.name || genre.toUpperCase()}
          </h2>
          {!genreSections[genre] ? (
            <div className="loading">Loading {genre} albums...</div>
          ) : genreSections[genre].error ? (
            <div className="error">{genreSections[genre].error}</div>
          ) : (
            <div className="albums-carousel">
              {genreSections[genre].albums.map(album => (
                <AlbumCard key={album.spotify_id} album={album} />
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
