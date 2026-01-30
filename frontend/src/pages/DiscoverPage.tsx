import React, { useEffect, useState } from 'react';
import type { Album } from '../types';
import { albumAPI } from '../api/client';
import { AlbumCard } from '../components/AlbumCard';
import { SearchBar } from '../components/SearchBar';
import axiosInstance from '../api/axiosInstance';
import '../styles/DiscoverPage.css';

interface SearchResult {
  id?: number;
  spotify_id?: string;
  name: string;
  title?: string;
  artist?: string;
  artists?: Array<{ name: string; id?: string }>;
  image_url?: string;
  release_date?: string;
  popularity?: number;
  type: 'album' | 'artist' | 'track';
  genres?: string[];
  followers?: number;
  duration_ms?: number;
  spotify_url?: string;
  preview_url?: string;
}

export const DiscoverPage: React.FC = () => {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'popular' | 'recent' | 'highest_rated'>('popular');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [failedImages, setFailedImages] = useState<Set<string>>(new Set());
  
  // Modal state
  const [selectedItem, setSelectedItem] = useState<SearchResult | null>(null);
  const [ratingValue, setRatingValue] = useState<number>(0);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);

  const handleSearchResults = (results: SearchResult[]) => {
    console.log('Search results received:', results);
    setSearchResults(results);
    setIsSearching(true);
  };

  const handleClearSearch = () => {
    setSearchResults([]);
    setIsSearching(false);
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchAlbums = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('Fetching albums with filter:', filter);
        let response;
        if (filter === 'popular') {
          response = await albumAPI.popular();
        } else if (filter === 'recent') {
          response = await albumAPI.recent();
        } else {
          response = await albumAPI.highestRated();
        }
        console.log('Albums fetched:', response.data);
        setAlbums(response.data);
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : 'Failed to fetch albums';
        setError(errMsg);
        console.error('Failed to fetch albums:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAlbums();
  }, [filter]);

  const handleAlbumClick = (album: Album) => {
    const searchResult: SearchResult = {
      id: album.id,
      spotify_id: album.spotify_id,
      name: album.title,
      title: album.title,
      image_url: album.image_url,
      release_date: album.release_date,
      popularity: album.popularity,
      type: 'album',
      genres: album.genres,
      spotify_url: album.spotify_url,
      artists: album.artists?.map(a => ({ name: a.name, id: a.spotify_id }))
    };
    setSelectedItem(searchResult);
    setRatingValue(0);
    setHoveredRating(0);
  };

  const handleItemClick = (item: SearchResult) => {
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
    if (!selectedItem) return;

    setIsSubmittingRating(true);
    try {
      const databaseRating = rating * 2;
      const payload: any = { rating: databaseRating };
      
      if (selectedItem.type === 'album' && selectedItem.id) {
        payload.album = selectedItem.id;
      } else if (selectedItem.type === 'artist' && selectedItem.id) {
        payload.artist = selectedItem.id;
      } else if (selectedItem.type === 'track' && selectedItem.id) {
        payload.track = selectedItem.id;
      } else {
        alert('This item from Spotify search cannot be rated directly. Save it to your library first!');
        setIsSubmittingRating(false);
        return;
      }

      await axiosInstance.post('/ratings/', payload);
      setRatingValue(rating);
    } catch (error: any) {
      const errorMsg = error?.response?.data?.detail || 'Failed to submit rating';
      alert(`${errorMsg}. Make sure you are logged in.`);
    } finally {
      setIsSubmittingRating(false);
    }
  };

  const formatDuration = (ms?: number) => {
    if (!ms) return '--:--';
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case 'album': return 'A';
      case 'artist': return 'R';
      case 'track': return 'T';
      default: return 'M';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'album': return '#79204f';
      case 'artist': return '#286471';
      case 'track': return '#5f2907';
      default: return '#372b3b';
    }
  };

  const getItemKey = (item: SearchResult, index: number) => {
    return item.spotify_id || item.id?.toString() || `item-${index}`;
  };

  return (
    <div className="discover-page">
      <div className="discover-header">
        <h1>Discover Music</h1>
        <SearchBar onSearchResults={handleSearchResults} />
        <div className="filter-buttons">
          <button
            className={`filter-btn ${filter === 'popular' ? 'active' : ''}`}
            onClick={() => setFilter('popular')}
          >
            Most Popular
          </button>
          <button
            className={`filter-btn ${filter === 'recent' ? 'active' : ''}`}
            onClick={() => setFilter('recent')}
          >
            Recently Released
          </button>
          <button
            className={`filter-btn ${filter === 'highest_rated' ? 'active' : ''}`}
            onClick={() => setFilter('highest_rated')}
          >
            Highest Rated
          </button>
        </div>
      </div>

      {isSearching && searchResults.length > 0 && (
        <div className="search-results">
          <div className="search-header">
            <h2>Search Results ({searchResults.length})</h2>
            <button onClick={handleClearSearch} className="clear-btn">Clear Search</button>
          </div>
          <div className="search-results-grid">
            {searchResults.map((item, index) => (
              <div 
                key={getItemKey(item, index)} 
                className={`search-result-card search-result-${item.type}`}
                onClick={() => handleItemClick(item)}
              >
                <div className="search-result-image">
                  {item.image_url && !failedImages.has(getItemKey(item, index)) ? (
                    <img 
                      src={item.image_url} 
                      alt={item.name || item.title}
                      onError={() => setFailedImages(prev => new Set(prev).add(getItemKey(item, index)))}
                    />
                  ) : (
                    <div className="search-result-placeholder">
                      {getTypeLabel(item.type)}
                    </div>
                  )}
                  <div className="search-result-type-badge" style={{ backgroundColor: getTypeColor(item.type) }}>
                    {item.type}
                  </div>
                </div>
                <div className="search-result-info">
                  <h3 className="search-result-title">{item.name || item.title}</h3>
                  <p className="search-result-artist">
                    {item.artist || (item.artists && item.artists.length > 0 
                      ? item.artists.map((a: any) => a.name).join(', ')
                      : '')}
                  </p>
                  {item.release_date && (
                    <p className="search-result-year">{item.release_date.substring(0, 4)}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {isSearching && searchResults.length === 0 && (
        <div className="loading">No results found</div>
      )}

      {!isSearching && (
        <>
          {loading && (
            <div className="loading">Loading albums...</div>
          )}
          
          {error && (
            <div className="error">Error: {error}</div>
          )}
          
          {!loading && !error && albums.length === 0 && (
            <div className="loading">No albums found</div>
          )}
          
          {!loading && !error && albums.length > 0 && (
            <div className="albums-grid">
              {albums.map((album) => (
                <AlbumCard
                  key={album.id}
                  album={album}
                  onClick={handleAlbumClick}
                />
              ))}
            </div>
          )}
        </>
      )}

      {/* Universal Detail Modal */}
      {selectedItem && (
        <div className="modal-overlay" onClick={handleModalClose}>
          <div className={`detail-modal modal-${selectedItem.type}`} onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={handleModalClose}>×</button>
            
            <div className="modal-left">
              {selectedItem.image_url && !failedImages.has(selectedItem.spotify_id || '') ? (
                <img 
                  src={selectedItem.image_url} 
                  alt={selectedItem.name || selectedItem.title}
                  className="modal-image"
                  onError={() => setFailedImages(prev => new Set(prev).add(selectedItem.spotify_id || ''))}
                />
              ) : (
                <div className="modal-placeholder">
                  <span style={{ fontSize: '3rem', fontWeight: 700, color: '#372b3b' }}>{getTypeLabel(selectedItem.type)}</span>
                </div>
              )}
            </div>

            <div className="modal-right">
              <div className="modal-type-badge" style={{ backgroundColor: getTypeColor(selectedItem.type) }}>
                {selectedItem.type}
              </div>
              
              <h2>{selectedItem.name || selectedItem.title}</h2>
              
              {selectedItem.artists && selectedItem.artists.length > 0 && (
                <p className="modal-artist">
                  {selectedItem.artists.map((a: any) => a.name).join(', ')}
                </p>
              )}
              
              {selectedItem.artist && !selectedItem.artists && (
                <p className="modal-artist">{selectedItem.artist}</p>
              )}

              <div className="modal-meta">
                {selectedItem.release_date && (
                  <span>📅 {selectedItem.release_date}</span>
                )}
                {selectedItem.popularity !== undefined && (
                  <span>Popularity: {selectedItem.popularity}%</span>
                )}
                {selectedItem.followers !== undefined && (
                  <span>👥 {(selectedItem.followers / 1000000).toFixed(1)}M followers</span>
                )}
                {selectedItem.duration_ms && (
                  <span>⏱️ {formatDuration(selectedItem.duration_ms)}</span>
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
                {selectedItem.preview_url && (
                  <button 
                    className="preview-btn"
                    onClick={() => {
                      const audio = new Audio(selectedItem.preview_url);
                      audio.play();
                    }}
                  >
                    ▶️ Play Preview
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
