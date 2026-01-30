import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { LandingPage } from './pages/LandingPage';
import { HomePage } from './pages/HomePage';
import { DiscoverPage } from './pages/DiscoverPage';
import AlbumPage from './pages/AlbumPage';
import { ArtistsPage } from './pages/ArtistsPage';
import { TracksPage } from './pages/TracksPage';
import { MyActivityPage } from './pages/MyActivityPage';
import { RecommendationPage } from './pages/RecommendationPage';
import { PreferencesModal } from './components/PreferencesModal';
import { useAuthStore } from './store/authStore';
import './App.css';

function AppContent() {
  const { isLoggedIn } = useAuthStore();
  const [showPreferences, setShowPreferences] = useState(false);
  const location = useLocation();
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    setIsTransitioning(true);
    const timer = setTimeout(() => setIsTransitioning(false), 100);
    return () => clearTimeout(timer);
  }, [location.pathname]);
  
  return (
    <div className="app" key={location.pathname}>
      {/* Preferences Modal - available globally */}
      <PreferencesModal isOpen={showPreferences} onClose={() => setShowPreferences(false)} />
      
      <Routes>
        {/* Landing Page - for non-authenticated users */}
        <Route path="/" element={isLoggedIn ? <Navigate to="/home" /> : <LandingPage />} />
        
        {/* Home - for authenticated users */}
        <Route path="/home" element={isLoggedIn ? (
          <>
            <Navbar onEditPreferences={() => setShowPreferences(true)} />
            <main className={`app-main ${isTransitioning ? 'transitioning' : ''}`}>
              <HomePage />
            </main>
          </>
        ) : <Navigate to="/" />} />
        
        {/* My Activity - for authenticated users */}
        <Route path="/activity" element={isLoggedIn ? (
          <>
            <Navbar onEditPreferences={() => setShowPreferences(true)} />
            <main className={`app-main ${isTransitioning ? 'transitioning' : ''}`}>
              <MyActivityPage />
            </main>
          </>
        ) : <Navigate to="/" />} />

        {/* AI Recommendations - for authenticated users */}
        <Route path="/recommendations" element={isLoggedIn ? (
          <>
            <Navbar onEditPreferences={() => setShowPreferences(true)} />
            <main className={`app-main ${isTransitioning ? 'transitioning' : ''}`}>
              <RecommendationPage />
            </main>
          </>
        ) : <Navigate to="/" />} />
        
        {/* Other authenticated routes with Navbar */}
        {isLoggedIn ? (
          <>
            <Route path="/discover" element={
              <>
                <Navbar onEditPreferences={() => setShowPreferences(true)} />
                <main className={`app-main ${isTransitioning ? 'transitioning' : ''}`}>
                  <DiscoverPage />
                </main>
              </>
            } />
            <Route path="/albums" element={
              <>
                <Navbar onEditPreferences={() => setShowPreferences(true)} />
                <main className={`app-main ${isTransitioning ? 'transitioning' : ''}`}>
                  <AlbumPage />
                </main>
              </>
            } />
            <Route path="/artists" element={
              <>
                <Navbar onEditPreferences={() => setShowPreferences(true)} />
                <main className={`app-main ${isTransitioning ? 'transitioning' : ''}`}>
                  <ArtistsPage />
                </main>
              </>
            } />
            <Route path="/tracks" element={
              <>
                <Navbar onEditPreferences={() => setShowPreferences(true)} />
                <main className={`app-main ${isTransitioning ? 'transitioning' : ''}`}>
                  <TracksPage />
                </main>
              </>
            } />
          </>
        ) : null}
      </Routes>
    </div>
  );
}

function App() {
  const { loadFromStorage } = useAuthStore();

  useEffect(() => {
    loadFromStorage();
  }, [loadFromStorage]);
  
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
