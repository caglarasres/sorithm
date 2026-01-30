export type Artist = {
  id: number;
  spotify_id: string;
  name: string;
  genres: string[];
  popularity: number;
  image_url: string | null;
  spotify_url: string | null;
  followers: number;
};

export type Album = {
  id: number;
  spotify_id: string;
  title: string;
  artists: Artist[];
  release_date: string;
  genres: string[];
  image_url: string;
  cover_image_small: string | null;
  total_tracks: number;
  spotify_url: string;
  popularity: number;
  total_ratings: number;
  average_rating: number;
  tracks: Track[];
  user_ratings: Rating[];
  reviews: Review[];
};

export type Track = {
  id: number;
  spotify_id: string;
  title: string;
  artists: Artist[];
  duration_ms: number;
  preview_url: string | null;
  track_number: number;
  explicit: boolean;
  spotify_url: string;
};

export type Rating = {
  id: number;
  username: string;
  album: number;
  rating: number;
  created_at: string;
};

export type Review = {
  id: number;
  username: string;
  album: number;
  title: string;
  content: string;
  rating: number | null;
  likes: number;
  created_at: string;
};

export type SavedAlbum = {
  id: number;
  album: Album;
  list_name: string;
  created_at: string;
};

export type UserList = {
  id: number;
  username: string;
  name: string;
  description: string;
  albums: Album[];
  is_public: boolean;
  created_at: string;
};

export type UserProfile = {
  id: number;
  username: string;
  email: string;
  bio: string;
  favorite_genres: string[];
  profile_image: string | null;
  followers_count: number;
  following_count: number;
  created_at: string;
};

export type User = {
  id: number;
  username: string;
  email: string;
  profile: UserProfile;
};
