import { create } from 'zustand';

interface AuthState {
  token: string | null;
  user: { id: number; username: string; email: string } | null;
  isLoggedIn: boolean;
  setAuth: (token: string, user: { id: number; username: string; email: string }) => void;
  logout: () => void;
  loadFromStorage: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  isLoggedIn: false,
  
  setAuth: (token, user) => {
    console.log('Setting auth:', { token, user });
    localStorage.setItem('auth_token', token);
    localStorage.setItem('user', JSON.stringify(user));
    set({ token, user, isLoggedIn: true });
    console.log('Auth set successfully');
  },
  
  logout: () => {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    set({ token: null, user: null, isLoggedIn: false });
  },
  
  loadFromStorage: () => {
    const token = localStorage.getItem('auth_token');
    const userStr = localStorage.getItem('user');
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        set({ token, user, isLoggedIn: true });
      } catch {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
      }
    }
  },
}));
