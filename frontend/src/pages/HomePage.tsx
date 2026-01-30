import React, { useEffect, useState } from 'react';
import type { Album } from '../types';
import { albumAPI } from '../api/client';
import { AlbumCard } from '../components/AlbumCard';
import { PreferencesModal } from '../components/PreferencesModal';
import '../styles/HomePage.css';

export const HomePage: React.FC = () => {
  const [forYouAlbums, setForYouAlbums] = useState<Album[]>([]);
  const [moodAlbums, setMoodAlbums] = useState<Album[]>([]);
  const [recentAlbums, setRecentAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPreferences, setShowPreferences] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    const fetchAlbums = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Fetch albums for different sections
        const [popular, recent, highest] = await Promise.all([
          albumAPI.popular(),
          albumAPI.recent(),
          albumAPI.highestRated(),
        ]);

        // Shuffle and slice for "For You" section
        const forYou = popular.data.sort(() => Math.random() - 0.5).slice(0, 6);
        setForYouAlbums(forYou);

        // Use recent albums for "Mood" section
        const moods = recent.data.sort(() => Math.random() - 0.5).slice(0, 6);
        setMoodAlbums(moods);

        // Use highest rated for "Trending"
        const trending = highest.data.sort(() => Math.random() - 0.5).slice(0, 6);
        setRecentAlbums(trending);
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : 'Failed to fetch albums';
        setError(errMsg);
        console.error('Failed to fetch albums:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAlbums();
  }, []);

  const handleAlbumClick = (album: Album) => {
    console.log('Album clicked:', album);
    // TODO: Navigate to album detail page
  };

  return (
    <div className="home-page">
      <PreferencesModal isOpen={showPreferences} onClose={() => setShowPreferences(false)} />

      <div className="hero-section">
        <div className="hero-content">
          <h1>Welcome to Sorithm</h1>
          <p>Discover, rate, and review your favorite music</p>
          <button className="preferences-btn" onClick={() => setShowPreferences(true)}>
            Set Music Preferences
          </button>
        </div>
      </div>

      {/* For You Section */}
      <section className="content-section">
        <div className="section-header">
          <h2>For You</h2>
          <p className="section-subtitle">Personalized picks just for you</p>
        </div>
        <div className="albums-carousel">
          {forYouAlbums.map((album) => (
            <div key={album.id} className="carousel-item">
              <AlbumCard
                album={album}
                onClick={handleAlbumClick}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Mood Section */}
      <section className="content-section">
        <div className="section-header">
          <h2>Moody Collections</h2>
          <p className="section-subtitle">Music for every mood</p>
        </div>
        <div className="albums-carousel">
          {moodAlbums.map((album) => (
            <div key={album.id} className="carousel-item">
              <AlbumCard
                album={album}
                onClick={handleAlbumClick}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Trending Section */}
      <section className="content-section">
        <div className="section-header">
          <h2>Trending Now</h2>
          <p className="section-subtitle">Most loved albums right now</p>
        </div>
        <div className="albums-carousel">
          {recentAlbums.map((album) => (
            <div key={album.id} className="carousel-item">
              <AlbumCard
                album={album}
                onClick={handleAlbumClick}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
