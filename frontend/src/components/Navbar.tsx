import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { ProfileDropdown } from './ProfileDropdown';
import '../styles/Navbar.css';

interface Props {
  onEditPreferences?: () => void;
}

export const Navbar: React.FC<Props> = ({ onEditPreferences }) => {
  const location = useLocation();
  const { isLoggedIn } = useAuthStore();

  const isActive = (path: string) => location.pathname === path;

  const homeLink = isLoggedIn ? '/home' : '/';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to={homeLink} className="navbar-logo">
          <span className="logo-icon">♪</span>
          Sorithm
        </Link>
        
        <ul className="nav-menu">
          <li className="nav-item">
            <Link
              to={homeLink}
              className={`nav-link ${isActive(homeLink) ? 'active' : ''}`}
            >
              Home
            </Link>
          </li>
          <li className="nav-item">
            <Link
              to="/discover"
              className={`nav-link ${isActive('/discover') ? 'active' : ''}`}
            >
              Discover
            </Link>
          </li>
          <li className="nav-item">
            <Link
              to="/albums"
              className={`nav-link ${isActive('/albums') ? 'active' : ''}`}
            >
              Albums
            </Link>
          </li>
          <li className="nav-item">
            <Link
              to="/artists"
              className={`nav-link ${isActive('/artists') ? 'active' : ''}`}
            >
              Artists
            </Link>
          </li>
          <li className="nav-item">
            <Link
              to="/tracks"
              className={`nav-link ${isActive('/tracks') ? 'active' : ''}`}
            >
              Tracks
            </Link>
          </li>
          <li className="nav-item">
            <Link
              to="/activity"
              className={`nav-link ${isActive('/activity') ? 'active' : ''}`}
            >
              My Activity
            </Link>
          </li>
          {isLoggedIn && (
            <li className="nav-item">
              <Link
                to="/recommendations"
                className={`nav-link ${isActive('/recommendations') ? 'active' : ''}`}
              >
                AI Recommendations
              </Link>
            </li>
          )}
        </ul>

        {isLoggedIn && onEditPreferences && (
          <div className="navbar-profile">
            <ProfileDropdown onEditPreferences={onEditPreferences} />
          </div>
        )}
      </div>
    </nav>
  );
};
