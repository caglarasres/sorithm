import axiosInstance from './axiosInstance';

// Music preferences API
export const preferencesAPI = {
  get: () => axiosInstance.get('/users/preferences/'),
  update: (preferences: any) => axiosInstance.put('/users/preferences/', preferences),
};

// Common genres, moods, and types
export const MUSIC_GENRES = [
  'rock', 'pop', 'jazz', 'hip-hop', 'electronic', 'classical',
  'country', 'r&b', 'folk', 'indie', 'metal', 'soul',
  'reggae', 'blues', 'dance', 'punk', 'ambient', 'experimental',
  'progressive rock', 'progressive metal', 'psychedelic', 'shoegaze',
  'post-rock', 'math rock', 'alternative rock', 'lo-fi',
  'synthwave', 'techno', 'house', 'trap', 'drill', 'afrobeats', 'latin'
];

export const MUSIC_MOODS = [
  'energetic', 'chill', 'happy', 'sad', 'melancholic',
  'intense', 'calm', 'uplifting', 'dark', 'romantic'
];

export const MUSIC_TYPES = [
  'acoustic', 'electric', 'instrumental', 'vocal-heavy',
  'experimental', 'live', 'sample-based', 'orchestral',
  'minimalist', 'maximalist'
];

export const MUSIC_DECADES = [
  '1960s', '1970s', '1980s', '1990s', '2000s', '2010s', '2020s'
];
