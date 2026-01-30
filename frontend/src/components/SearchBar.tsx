import React, { useState, useCallback, useRef } from 'react';
import '../styles/SearchBar.css';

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

interface SearchBarProps {
  onSearchResults?: (results: SearchResult[]) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({ onSearchResults }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchType, setSearchType] = useState<'all' | 'album' | 'artist' | 'track'>('all');
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    // Cancel previous request if any
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    try {
      setLoading(true);
      
      const searchPromises: Promise<SearchResult[]>[] = [];
      const signal = abortControllerRef.current.signal;
      
      // Search based on type - use Promise.all for parallel requests
      if (searchType === 'all' || searchType === 'album') {
        searchPromises.push(
          fetch(`http://localhost:8000/api/albums/spotify_search/?q=${encodeURIComponent(query)}`, { signal })
            .then(res => res.json())
            .then(data => data.map((item: any) => ({ ...item, type: 'album' as const })))
            .catch(() => [])
        );
      }
      
      if (searchType === 'all' || searchType === 'artist') {
        searchPromises.push(
          fetch(`http://localhost:8000/api/artists/spotify_search/?q=${encodeURIComponent(query)}`, { signal })
            .then(res => res.json())
            .then(data => data.map((item: any) => ({ ...item, type: 'artist' as const })))
            .catch(() => [])
        );
      }
      
      if (searchType === 'all' || searchType === 'track') {
        searchPromises.push(
          fetch(`http://localhost:8000/api/tracks/spotify_search/?q=${encodeURIComponent(query)}`, { signal })
            .then(res => res.json())
            .then(data => data.map((item: any) => ({ ...item, type: 'track' as const })))
            .catch(() => [])
        );
      }
      
      const results = await Promise.all(searchPromises);
      const allResults = results.flat();
      
      console.log('All search results:', allResults);
      onSearchResults?.(allResults);
    } catch (error: any) {
      if (error.name !== 'AbortError') {
        console.error('Search failed:', error);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="search-bar" onSubmit={handleSearch}>
      <div className="search-type-selector">
        <button 
          type="button" 
          className={`type-btn ${searchType === 'all' ? 'active' : ''}`}
          onClick={() => setSearchType('all')}
        >
          All
        </button>
        <button 
          type="button" 
          className={`type-btn ${searchType === 'album' ? 'active' : ''}`}
          onClick={() => setSearchType('album')}
        >
          Albums
        </button>
        <button 
          type="button" 
          className={`type-btn ${searchType === 'artist' ? 'active' : ''}`}
          onClick={() => setSearchType('artist')}
        >
          Artists
        </button>
        <button 
          type="button" 
          className={`type-btn ${searchType === 'track' ? 'active' : ''}`}
          onClick={() => setSearchType('track')}
        >
          Tracks
        </button>
      </div>
      <div className="search-input-container">
        <input
          type="text"
          placeholder={`Search ${searchType === 'all' ? 'albums, artists, tracks' : searchType + 's'}...`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="search-input"
        />
        <button type="submit" className="search-button" disabled={loading}>
          {loading ? <span className="search-spinner"></span> : <span className="search-icon">⌕</span>}
        </button>
      </div>
    </form>
  );
};
