import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { preferencesAPI } from '../api/preferences';
import '../styles/ProfileDropdown.css';

interface UserPreferences {
  favorite_genres: string[];
  music_moods: string[];
  music_types: string[];
  music_decades: string[];
  genre_importance: number;
  mood_importance: number;
  artist_importance: number;
}

interface Props {
  onEditPreferences: () => void;
}

export const ProfileDropdown: React.FC<Props> = ({ onEditPreferences }) => {
  const { user, logout } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      loadPreferences();
    }
  }, [isOpen]);

  const loadPreferences = async () => {
    try {
      setLoading(true);
      const response = await preferencesAPI.get();
      setPreferences(response.data);
    } catch (error) {
      console.error('Error loading preferences:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  const handleEditClick = () => {
    setIsOpen(false);
    onEditPreferences();
  };

  return (
    <div className="profile-dropdown-container">
      <button
        className="profile-button"
        onClick={() => setIsOpen(!isOpen)}
        title={user?.username}
      >
        <span className="profile-avatar">{user?.username?.[0]?.toUpperCase() || 'U'}</span>
      </button>

      {isOpen && (
        <div className="profile-dropdown">
          <div className="profile-header">
            <div className="profile-info">
              <h3>{user?.username}</h3>
              <p>{user?.email}</p>
            </div>
          </div>

          <div className="profile-divider"></div>

          <div className="preferences-section">
            <div className="preferences-header">
              <h4>Music Preferences</h4>
              {!loading && preferences && (
                <button className="btn-edit-mini" onClick={handleEditClick}>
                  Edit
                </button>
              )}
            </div>

            {loading ? (
              <p className="loading-text">Loading preferences...</p>
            ) : preferences ? (
              <div className="preferences-display">
                {preferences.favorite_genres && preferences.favorite_genres.length > 0 && (
                  <div className="pref-item">
                    <label>Genres:</label>
                    <div className="tags">
                      {preferences.favorite_genres.map((genre) => (
                        <span key={genre} className="tag">
                          {genre}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {preferences.music_moods && preferences.music_moods.length > 0 && (
                  <div className="pref-item">
                    <label>Moods:</label>
                    <div className="tags">
                      {preferences.music_moods.map((mood) => (
                        <span key={mood} className="tag">
                          {mood}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {preferences.music_types && preferences.music_types.length > 0 && (
                  <div className="pref-item">
                    <label>Types:</label>
                    <div className="tags">
                      {preferences.music_types.map((type) => (
                        <span key={type} className="tag">
                          {type}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {preferences.music_decades && preferences.music_decades.length > 0 && (
                  <div className="pref-item">
                    <label>Decades:</label>
                    <div className="tags">
                      {preferences.music_decades.map((decade) => (
                        <span key={decade} className="tag">
                          {decade}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {(!preferences.favorite_genres || preferences.favorite_genres.length === 0) &&
                  (!preferences.music_moods || preferences.music_moods.length === 0) &&
                  (!preferences.music_types || preferences.music_types.length === 0) &&
                  (!preferences.music_decades || preferences.music_decades.length === 0) && (
                    <p className="no-prefs">No preferences set yet</p>
                  )}
              </div>
            ) : (
              <p className="no-prefs">Failed to load preferences</p>
            )}
          </div>

          <div className="profile-divider"></div>

          <button className="btn-logout-dropdown" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}

      {isOpen && <div className="profile-overlay" onClick={() => setIsOpen(false)}></div>}
    </div>
  );
};
