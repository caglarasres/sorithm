import axios from 'axios';
import type { Album, Artist, Rating, Review, SavedAlbum, UserList, User } from '../types';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
});

// Albums
export const albumAPI = {
  list: (params?: Record<string, unknown>) => 
    api.get<Album[]>('/albums/', { params }),
  
  retrieve: (id: number) => 
    api.get<Album>(`/albums/${id}/`),
  
  search: (query: string) => 
    api.get<Album[]>('/albums/', { params: { search: query } }),
  
  popular: () => 
    api.get<Album[]>('/albums/popular/'),
  
  recent: () => 
    api.get<Album[]>('/albums/recent/'),
  
  highestRated: () => 
    api.get<Album[]>('/albums/highest_rated/'),
  
  getReviews: (albumId: number) => 
    api.get<Review[]>(`/albums/${albumId}/reviews/`),
  
  getRatings: (albumId: number) => 
    api.get<Rating[]>(`/albums/${albumId}/ratings/`),
};

// Artists
export const artistAPI = {
  list: (params?: Record<string, unknown>) => 
    api.get<Artist[]>('/artists/', { params }),
  
  retrieve: (id: number) => 
    api.get<Artist>(`/artists/${id}/`),
  
  search: (query: string) => 
    api.get<Artist[]>('/artists/', { params: { search: query } }),
  
  getAlbums: (artistId: number) => 
    api.get<Album[]>(`/artists/${artistId}/albums/`),
};

// Ratings
export const ratingAPI = {
  list: () => 
    api.get<Rating[]>('/ratings/'),
  
  create: (albumId: number, rating: number) => 
    api.post<Rating>('/ratings/', { album: albumId, rating }),
  
  update: (id: number, rating: number) => 
    api.patch<Rating>(`/ratings/${id}/`, { rating }),
  
  delete: (id: number) => 
    api.delete(`/ratings/${id}/`),
};

// Reviews
export const reviewAPI = {
  list: (params?: Record<string, unknown>) => 
    api.get<Review[]>('/reviews/', { params }),
  
  create: (albumId: number, data: { title: string; content: string; rating?: number }) => 
    api.post<Review>('/reviews/', { album: albumId, ...data }),
  
  update: (id: number, data: Partial<Review>) => 
    api.patch<Review>(`/reviews/${id}/`, data),
  
  delete: (id: number) => 
    api.delete(`/reviews/${id}/`),
};

// Saved Albums
export const savedAlbumAPI = {
  list: () => 
    api.get<SavedAlbum[]>('/saved-albums/'),
  
  create: (albumId: number, listName: string = 'Favorites') => 
    api.post<SavedAlbum>('/saved-albums/', { album: albumId, list_name: listName }),
  
  delete: (id: number) => 
    api.delete(`/saved-albums/${id}/`),
};

// User Lists
export const userListAPI = {
  list: (params?: Record<string, unknown>) => 
    api.get<UserList[]>('/lists/', { params }),
  
  create: (data: { name: string; description: string; is_public: boolean }) => 
    api.post<UserList>('/lists/', data),
  
  update: (id: number, data: Partial<UserList>) => 
    api.patch<UserList>(`/lists/${id}/`, data),
  
  delete: (id: number) => 
    api.delete(`/lists/${id}/`),
};

// Users
export const userAPI = {
  list: () => 
    api.get<User[]>('/users/'),
  
  retrieve: (username: string) => 
    api.get<User>(`/users/${username}/`),
  
  follow: (username: string) => 
    api.post(`/users/${username}/follow/`),
  
  unfollow: (username: string) => 
    api.post(`/users/${username}/unfollow/`),
};

export default api;
