import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

interface AuthResponse {
  user: {
    id: number;
    username: string;
    email: string;
  };
  token: string;
}

interface LoginRequest {
  username: string;
  password: string;
}

interface RegisterRequest {
  username: string;
  email: string;
  password: string;
}

export const authAPI = {
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    try {
      console.log('Registering with:', data);
      const response = await axios.post(`${API_BASE}/auth/register/`, data);
      console.log('Register response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Register error:', error);
      throw error;
    }
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    try {
      console.log('Logging in with:', data);
      const response = await axios.post(`${API_BASE}/auth/login/`, data);
      console.log('Login response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },
};
