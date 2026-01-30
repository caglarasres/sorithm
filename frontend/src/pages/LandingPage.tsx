import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { authAPI } from '../api/auth';
import '../styles/LandingPage.css';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLoginClick = () => {
    setShowSignup(false);
    setShowLogin(true);
  };

  const handleSignupClick = () => {
    setShowLogin(false);
    setShowSignup(true);
  };

  const handleClose = () => {
    setShowLogin(false);
    setShowSignup(false);
  };

  return (
    <div className="landing-page">
      <div className="landing-container">
        {/* Header */}
        <header className="landing-header">
          <div className="logo">
            <span className="logo-icon">♪</span>
            <span className="logo-text">Sorithm</span>
          </div>
          <div className="auth-buttons">
            <button onClick={handleLoginClick} className="btn-login">
              Login
            </button>
            <button onClick={handleSignupClick} className="btn-signup">
              Sign Up
            </button>
          </div>
        </header>

        {/* Hero Section */}
        <section className="hero">
          <div className="hero-content">
            <h1>Discover, Rate & Share Music</h1>
            <p className="hero-subtitle">
              Your personal music diary. Rate albums, write reviews, and discover what others love.
            </p>
            <button onClick={handleSignupClick} className="cta-button">
              Get Started
            </button>
          </div>
        </section>

        {/* Features Section */}
        <section className="features">
          <h2>Why Sorithm?</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">🎵</div>
              <h3>Discover Music</h3>
              <p>Explore thousands of albums and find your next favorite artist.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">⭐</div>
              <h3>Rate & Review</h3>
              <p>Share your thoughts on albums and see what others think.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">👥</div>
              <h3>Connect</h3>
              <p>Follow friends and see what music they're loving right now.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Track Your Taste</h3>
              <p>Keep track of your music journey with personalized statistics.</p>
            </div>
          </div>
        </section>

        {/* Login Modal */}
        {showLogin && (
          <div className="modal-overlay" onClick={handleClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={handleClose}>×</button>
              <h2>Login</h2>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const username = formData.get('username') as string;
                const password = formData.get('password') as string;

                try {
                  setError('');
                  setIsLoading(true);
                  const response = await authAPI.login({ username, password });
                  setAuth(response.token, response.user);
                  
                  // Use setTimeout to ensure state is updated before navigation
                  setTimeout(() => {
                    navigate('/home');
                  }, 100);
                } catch (err: any) {
                  console.error('Login error:', err);
                  const errorMsg = err.response?.data?.detail || err.message || 'Login failed';
                  console.log('Setting error message:', errorMsg);
                  setError(errorMsg);
                } finally {
                  setIsLoading(false);
                }
              }}>
                {error && <div className="error-message">{error}</div>}
                <input
                  type="text"
                  name="username"
                  placeholder="Username"
                  className="form-input"
                  required
                />
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  className="form-input"
                  required
                />
                <button type="submit" className="form-button" disabled={isLoading}>
                  {isLoading ? 'Logging in...' : 'Login'}
                </button>
              </form>
              <p className="form-switch">
                Don't have an account?{' '}
                <button onClick={handleSignupClick} className="link-button">
                  Sign up here
                </button>
              </p>
            </div>
          </div>
        )}

        {/* Signup Modal */}
        {showSignup && (
          <div className="modal-overlay" onClick={handleClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={handleClose}>×</button>
              <h2>Sign Up</h2>
              <form onSubmit={async (e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                const username = formData.get('username') as string;
                const email = formData.get('email') as string;
                const password = formData.get('password') as string;
                const confirmPassword = formData.get('confirmPassword') as string;

                if (password !== confirmPassword) {
                  setError('Passwords do not match');
                  return;
                }

                try {
                  setError('');
                  setIsLoading(true);
                  const response = await authAPI.register({ username, email, password });
                  setAuth(response.token, response.user);
                  
                  // Use setTimeout to ensure state is updated before navigation
                  setTimeout(() => {
                    navigate('/home');
                  }, 100);
                } catch (err: any) {
                  console.error('Signup error:', err);
                  const errorMsg = err.response?.data?.detail || err.message || 'Sign up failed';
                  console.log('Setting error message:', errorMsg);
                  setError(errorMsg);
                } finally {
                  setIsLoading(false);
                }
              }}>
                {error && <div className="error-message">{error}</div>}
                <input
                  type="text"
                  name="username"
                  placeholder="Username"
                  className="form-input"
                  required
                />
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  className="form-input"
                  required
                />
                <input
                  type="password"
                  name="password"
                  placeholder="Password"
                  className="form-input"
                  required
                />
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm Password"
                  className="form-input"
                  required
                />
                <button type="submit" className="form-button" disabled={isLoading}>
                  {isLoading ? 'Creating account...' : 'Sign Up'}
                </button>
              </form>
              <p className="form-switch">
                Already have an account?{' '}
                <button onClick={handleLoginClick} className="link-button">
                  Login here
                </button>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
