import { create } from 'zustand';
import { Album, Artist, User } from '../types';

interface AppStore {
  // Search & Discover
  searchResults: Album[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  setSearchResults: (results: Album[]) => void;

  // User
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (isAuth: boolean) => void;

  // View State
  currentAlbum: Album | null;
  setCurrentAlbum: (album: Album | null) => void;

  // UI State
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
  error: string | null;
  setError: (error: string | null) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  // Search & Discover
  searchResults: [],
  searchQuery: '',
  setSearchQuery: (query: string) => set({ searchQuery: query }),
  setSearchResults: (results: Album[]) => set({ searchResults: results }),

  // User
  currentUser: null,
  setCurrentUser: (user: User | null) => set({ currentUser: user }),
  isAuthenticated: false,
  setIsAuthenticated: (isAuth: boolean) => set({ isAuthenticated: isAuth }),

  // View State
  currentAlbum: null,
  setCurrentAlbum: (album: Album | null) => set({ currentAlbum: album }),

  // UI State
  isLoading: false,
  setIsLoading: (loading: boolean) => set({ isLoading: loading }),
  error: null,
  setError: (error: string | null) => set({ error: error }),
}));
