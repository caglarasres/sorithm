import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { preferencesAPI, MUSIC_GENRES, MUSIC_MOODS, MUSIC_TYPES, MUSIC_DECADES } from '../api/preferences';
import '../styles/PreferencesModal.css';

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
  isOpen: boolean;
  onClose: () => void;
  onSave?: (preferences: UserPreferences) => void;
}

// Genre info data
const GENRE_INFO: Record<string, { description: string; artists: string[] }> = {
  'rock': {
    description: 'Guitar-driven music with strong beats, originated in 1950s. Includes subgenres like hard rock, punk, and alternative.',
    artists: ['Led Zeppelin', 'Queen', 'Nirvana', 'The Rolling Stones', 'AC/DC']
  },
  'pop': {
    description: 'Mainstream popular music with catchy melodies, hooks, and accessible lyrics.',
    artists: ['Michael Jackson', 'Taylor Swift', 'Madonna', 'The Weeknd', 'Dua Lipa']
  },
  'hip-hop': {
    description: 'Rhythmic music featuring rapping, sampling, and beat-making. Born in 1970s New York.',
    artists: ['Kendrick Lamar', 'Jay-Z', 'Drake', 'Tupac', 'Kanye West']
  },
  'r&b': {
    description: 'Rhythm and Blues - soulful vocals with jazz, gospel, and blues influences.',
    artists: ['Frank Ocean', 'SZA', 'Beyoncé', 'The Weeknd', 'Usher']
  },
  'jazz': {
    description: 'Improvisational music with complex harmonies, originated in early 20th century New Orleans.',
    artists: ['Miles Davis', 'John Coltrane', 'Billie Holiday', 'Louis Armstrong', 'Thelonious Monk']
  },
  'classical': {
    description: 'Western art music tradition spanning centuries, featuring orchestral and chamber compositions.',
    artists: ['Mozart', 'Beethoven', 'Bach', 'Chopin', 'Vivaldi']
  },
  'electronic': {
    description: 'Music created primarily with electronic instruments and technology.',
    artists: ['Daft Punk', 'Aphex Twin', 'Kraftwerk', 'Deadmau5', 'Skrillex']
  },
  'country': {
    description: 'American roots music with storytelling lyrics, acoustic guitars, and fiddles.',
    artists: ['Johnny Cash', 'Dolly Parton', 'Willie Nelson', 'Chris Stapleton', 'Kacey Musgraves']
  },
  'metal': {
    description: 'Heavy, amplified rock with powerful guitar riffs and aggressive vocals.',
    artists: ['Metallica', 'Iron Maiden', 'Black Sabbath', 'Slayer', 'Megadeth']
  },
  'punk': {
    description: 'Fast, raw rock music with rebellious attitude, emerged in 1970s.',
    artists: ['Ramones', 'Sex Pistols', 'The Clash', 'Green Day', 'Blink-182']
  },
  'folk': {
    description: 'Traditional acoustic music with storytelling, often featuring guitar and harmonica.',
    artists: ['Bob Dylan', 'Joni Mitchell', 'Fleet Foxes', 'Bon Iver', 'Iron & Wine']
  },
  'blues': {
    description: 'Emotional music rooted in African American history, featuring 12-bar progressions.',
    artists: ['B.B. King', 'Muddy Waters', 'Robert Johnson', 'Stevie Ray Vaughan', 'John Lee Hooker']
  },
  'reggae': {
    description: 'Jamaican music with offbeat rhythms and socially conscious lyrics.',
    artists: ['Bob Marley', 'Peter Tosh', 'Jimmy Cliff', 'Toots and the Maytals', 'Burning Spear']
  },
  'soul': {
    description: 'Deeply emotional music combining R&B with gospel influences.',
    artists: ['Aretha Franklin', 'Marvin Gaye', 'Otis Redding', 'Stevie Wonder', 'Al Green']
  },
  'indie': {
    description: 'Independent music outside major labels, often experimental and artistic.',
    artists: ['Arctic Monkeys', 'Tame Impala', 'Radiohead', 'The Strokes', 'Vampire Weekend']
  },
  'dance': {
    description: 'Upbeat electronic music designed for dancing and clubs.',
    artists: ['Daft Punk', 'Calvin Harris', 'Avicii', 'David Guetta', 'Tiësto']
  },
  'ambient': {
    description: 'Atmospheric music emphasizing tone and texture over rhythm.',
    artists: ['Brian Eno', 'Aphex Twin', 'Boards of Canada', 'Tangerine Dream', 'Stars of the Lid']
  },
  'experimental': {
    description: 'Avant-garde music pushing boundaries of conventional sound and structure.',
    artists: ['Brian Eno', 'Björk', 'Aphex Twin', 'Thom Yorke', 'Arca']
  },
  'progressive rock': {
    description: 'Complex song structures, time signature changes, and conceptual albums.',
    artists: ['Pink Floyd', 'Yes', 'Genesis', 'King Crimson', 'Porcupine Tree']
  },
  'progressive metal': {
    description: 'Technical metal with odd time signatures and long compositions.',
    artists: ['Dream Theater', 'Tool', 'Opeth', 'Haken', 'Meshuggah']
  },
  'psychedelic': {
    description: 'Mind-expanding music with surreal sounds and effects.',
    artists: ['Pink Floyd', 'Tame Impala', 'The Doors', 'Jefferson Airplane', 'MGMT']
  },
  'shoegaze': {
    description: 'Dense layers of distorted guitars with ethereal vocals.',
    artists: ['My Bloody Valentine', 'Slowdive', 'Ride', 'Cocteau Twins', 'Lush']
  },
  'post-rock': {
    description: 'Instrumental-focused rock building atmosphere over traditional song structures.',
    artists: ['Godspeed You! Black Emperor', 'Sigur Rós', 'Explosions in the Sky', 'Mogwai']
  },
  'math rock': {
    description: 'Rhythmically complex rock with irregular time signatures.',
    artists: ['American Football', 'Toe', 'TTNG', 'Don Caballero']
  },
  'alternative rock': {
    description: 'Rock music outside the mainstream with experimental influences.',
    artists: ['Radiohead', 'The Smashing Pumpkins', 'R.E.M.', 'Pixies', 'Muse']
  },
  'lo-fi': {
    description: 'Relaxed, imperfect recordings often used for studying or chilling.',
    artists: ['J Dilla', 'Nujabes', 'Clairo', 'Joji', 'Tomppabeats']
  },
  'synthwave': {
    description: 'Retro-futuristic electronic music inspired by 80s aesthetics.',
    artists: ['Kavinsky', 'Carpenter Brut', 'Perturbator', 'HOME']
  },
  'techno': {
    description: 'Repetitive electronic dance music focused on rhythm and groove.',
    artists: ['Jeff Mills', 'Charlotte de Witte', 'Richie Hawtin', 'Adam Beyer']
  },
  'house': {
    description: 'Four-on-the-floor dance music with soulful and groovy vibes.',
    artists: ['Frankie Knuckles', 'Disclosure', 'Daft Punk', 'Peggy Gou']
  },
  'trap': {
    description: 'Hip-hop subgenre with heavy 808s and hi-hat patterns.',
    artists: ['Travis Scott', 'Future', 'Playboi Carti', 'Metro Boomin']
  },
  'drill': {
    description: 'Dark, aggressive hip-hop with minimal beats and street-oriented lyrics.',
    artists: ['Pop Smoke', 'Central Cee', 'Chief Keef']
  },
  'afrobeats': {
    description: 'Modern African pop blending dance, hip-hop, and electronic influences.',
    artists: ['Burna Boy', 'Wizkid', 'Rema', 'Tems']
  },
  'latin': {
    description: 'Latin American influenced pop, reggaeton, and urban music.',
    artists: ['Bad Bunny', 'J Balvin', 'Rosalía', 'Karol G']
  }
};

// Mood info data
const MOOD_INFO: Record<string, string> = {
  'energetic': 'High-tempo, upbeat music perfect for workouts and motivation.',
  'chill': 'Laid-back vibes for casual listening and relaxation.',
  'happy': 'Uplifting, cheerful music that boosts your mood.',
  'sad': 'Emotional music for processing feelings and reflection.',
  'melancholic': 'Emotional, introspective music for reflective moments.',
  'intense': 'Powerful, dramatic music with strong emotional impact.',
  'calm': 'Peaceful, soothing sounds for relaxation.',
  'uplifting': 'Inspiring music that elevates your spirits.',
  'dark': 'Moody, atmospheric music with deeper tones.',
  'romantic': 'Intimate, emotional music for love and connection.'
};

// Type info data  
const TYPE_INFO: Record<string, string> = {
  'acoustic': 'Unplugged, natural sound without electronic amplification.',
  'electric': 'Amplified instruments with electronic processing.',
  'instrumental': 'Music without vocals, focusing on melodies.',
  'vocal-heavy': 'Emphasis on singing and vocal performances.',
  'experimental': 'Unconventional approaches to music making.',
  'live': 'Concert recordings capturing authentic performance energy.',
  'sample-based': 'Music built from samples of other recordings.',
  'orchestral': 'Full orchestra arrangements with classical instruments.',
  'minimalist': 'Stripped-down, essential sounds with few elements.',
  'maximalist': 'Rich, layered productions with many elements.'
};

export const PreferencesModal: React.FC<Props> = ({ isOpen, onClose, onSave }) => {
  const [preferences, setPreferences] = useState<UserPreferences>({
    favorite_genres: [],
    music_moods: [],
    music_types: [],
    music_decades: [],
    genre_importance: 0.5,
    mood_importance: 0.3,
    artist_importance: 0.2,
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [tooltip, setTooltip] = useState<{
    content: React.ReactNode;
    x: number;
    y: number;
  } | null>(null);

  const showTooltip = (e: React.MouseEvent, content: React.ReactNode) => {
    const rect = (e.target as HTMLElement).getBoundingClientRect();
    setTooltip({
      content,
      x: rect.left + rect.width / 2,
      y: rect.top - 10
    });
  };

  const hideTooltip = () => {
    setTooltip(null);
  };

  useEffect(() => {
    if (isOpen) {
      loadPreferences();
    }
  }, [isOpen]);

  const loadPreferences = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await preferencesAPI.get();
      setPreferences(response.data);
    } catch (error: any) {
      console.error('Error loading preferences:', error);
      setError('Failed to load preferences');
    } finally {
      setLoading(false);
    }
  };

  const toggleSelection = (array: string[], item: string) => {
    if (array.includes(item)) {
      return array.filter(i => i !== item);
    } else {
      return [...array, item];
    }
  };

  const handleGenreToggle = (genre: string) => {
    setPreferences({
      ...preferences,
      favorite_genres: toggleSelection(preferences.favorite_genres, genre)
    });
  };

  const handleMoodToggle = (mood: string) => {
    setPreferences({
      ...preferences,
      music_moods: toggleSelection(preferences.music_moods, mood)
    });
  };

  const handleTypeToggle = (type: string) => {
    setPreferences({
      ...preferences,
      music_types: toggleSelection(preferences.music_types, type)
    });
  };

  const handleDecadeToggle = (decade: string) => {
    setPreferences({
      ...preferences,
      music_decades: toggleSelection(preferences.music_decades, decade)
    });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      await preferencesAPI.update(preferences);
      onSave?.(preferences);
      setTimeout(() => onClose(), 500);
    } catch (error: any) {
      console.error('Error saving preferences:', error);
      setError(error.response?.data?.detail || 'Failed to save preferences');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="preferences-overlay" onClick={onClose}>
      <div className="preferences-modal" onClick={(e) => e.stopPropagation()}>
        <div className="preferences-header">
          <h2>Music Preferences</h2>
          <button className="close-btn" onClick={onClose} disabled={saving}>×</button>
        </div>

        {error && <div className="preferences-error">{error}</div>}

        {loading ? (
          <div className="preferences-loading">
            <p>Loading your preferences...</p>
          </div>
        ) : (
          <div className="preferences-content">
          {/* Genres */}
          <section className="preference-section">
            <h3>Favorite Genres</h3>
            <div className="tag-grid">
              {MUSIC_GENRES.map(genre => (
                <button
                  key={genre}
                  className={`tag ${preferences.favorite_genres.includes(genre) ? 'active' : ''}`}
                  onClick={() => handleGenreToggle(genre)}
                  onMouseEnter={(e) => GENRE_INFO[genre] && showTooltip(e, (
                    <>
                      <p className="info-description">{GENRE_INFO[genre].description}</p>
                      <p className="info-artists"><strong>Notable artists:</strong> {GENRE_INFO[genre].artists.join(', ')}</p>
                    </>
                  ))}
                  onMouseLeave={hideTooltip}
                >
                  {genre}
                </button>
              ))}
            </div>
          </section>

          {/* Moods */}
          <section className="preference-section">
            <h3>Music Moods</h3>
            <div className="tag-grid">
              {MUSIC_MOODS.map(mood => (
                <button
                  key={mood}
                  className={`tag ${preferences.music_moods.includes(mood) ? 'active' : ''}`}
                  onClick={() => handleMoodToggle(mood)}
                  onMouseEnter={(e) => MOOD_INFO[mood] && showTooltip(e, (
                    <p className="info-description">{MOOD_INFO[mood]}</p>
                  ))}
                  onMouseLeave={hideTooltip}
                >
                  {mood}
                </button>
              ))}
            </div>
          </section>

          {/* Types */}
          <section className="preference-section">
            <h3>Music Types</h3>
            <div className="tag-grid">
              {MUSIC_TYPES.map(type => (
                <button
                  key={type}
                  className={`tag ${preferences.music_types.includes(type) ? 'active' : ''}`}
                  onClick={() => handleTypeToggle(type)}
                  onMouseEnter={(e) => TYPE_INFO[type] && showTooltip(e, (
                    <p className="info-description">{TYPE_INFO[type]}</p>
                  ))}
                  onMouseLeave={hideTooltip}
                >
                  {type}
                </button>
              ))}
            </div>
          </section>

          {/* Decades */}
          <section className="preference-section">
            <h3>Favorite Decades</h3>
            <div className="tag-grid">
              {MUSIC_DECADES.map(decade => (
                <button
                  key={decade}
                  className={`tag ${preferences.music_decades.includes(decade) ? 'active' : ''}`}
                  onClick={() => handleDecadeToggle(decade)}
                >
                  {decade}
                </button>
              ))}
            </div>
          </section>

          {/* Importance Weights */}
          <section className="preference-section">
            <h3>Recommendation Weights</h3>
            <div className="weight-sliders">
              <div className="slider-group">
                <label>Genre Importance: {Math.round(preferences.genre_importance * 100)}%</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={preferences.genre_importance}
                  onChange={(e) => setPreferences({
                    ...preferences,
                    genre_importance: parseFloat(e.target.value)
                  })}
                  className="slider"
                />
              </div>
              <div className="slider-group">
                <label>Mood Importance: {Math.round(preferences.mood_importance * 100)}%</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={preferences.mood_importance}
                  onChange={(e) => setPreferences({
                    ...preferences,
                    mood_importance: parseFloat(e.target.value)
                  })}
                  className="slider"
                />
              </div>
              <div className="slider-group">
                <label>Artist Importance: {Math.round(preferences.artist_importance * 100)}%</label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={preferences.artist_importance}
                  onChange={(e) => setPreferences({
                    ...preferences,
                    artist_importance: parseFloat(e.target.value)
                  })}
                  className="slider"
                />
              </div>
            </div>
          </section>
          </div>
        )}

        <div className="preferences-footer">
          <button className="btn-cancel" onClick={onClose} disabled={saving}>Cancel</button>
          <button className="btn-save" onClick={handleSave} disabled={saving || loading}>
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </div>
      
      {/* Tooltip Portal */}
      {tooltip && ReactDOM.createPortal(
        <div 
          className="info-tooltip-portal"
          style={{
            left: tooltip.x,
            top: tooltip.y
          }}
        >
          {tooltip.content}
        </div>,
        document.body
      )}
    </div>
  );
};
