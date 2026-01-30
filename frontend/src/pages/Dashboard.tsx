import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { PreferencesModal } from '../components/PreferencesModal';
import '../styles/Dashboard.css';

interface Props {
  onEditPreferences?: () => void;
}

export const Dashboard: React.FC<Props> = ({ onEditPreferences }) => {
  const { user, logout } = useAuthStore();
  const [showPreferences, setShowPreferences] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleLogout = () => {
    logout();
    window.location.href = '/';
  };

  const handleEditClick = () => {
    setShowPreferences(true);
    onEditPreferences?.();
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div className="dashboard-welcome">
          <h1>Welcome back, {user?.username}! 🎵</h1>
          <p>Your personal music discovery hub</p>
        </div>
        <div className="dashboard-actions">
          <button onClick={handleEditClick} className="btn-preferences">
            🎯 Music Preferences
          </button>
          <button onClick={handleLogout} className="btn-logout">
            Logout
          </button>
        </div>
      </div>

      <div className="dashboard-content">
        <section className="dashboard-section">
          <h2>Featured Albums</h2>
          <p className="coming-soon">Coming soon...</p>
        </section>

        <section className="dashboard-section">
          <h2>Your Recent Activity</h2>
          <p className="coming-soon">Coming soon...</p>
        </section>

        <section className="dashboard-section">
          <h2>Recommended For You</h2>
          <p className="coming-soon">Coming soon...</p>
        </section>
      </div>

      <PreferencesModal
        isOpen={showPreferences}
        onClose={() => setShowPreferences(false)}
      />
    </div>
  );
};
