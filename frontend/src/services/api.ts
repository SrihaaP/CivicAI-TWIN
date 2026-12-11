import axios from 'axios';
import { User, Complaint, AIAnalysisResult, InfrastructureNode, CityAnalytics } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach JWT access token to requests
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('civic_access_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Automatic refresh token handling on 401
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('civic_refresh_token');
      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE_URL}/auth/refresh`, {
            refresh_token: refreshToken,
          });
          const newAccessToken = res.data.access_token;
          localStorage.setItem('civic_access_token', newAccessToken);
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return apiClient(originalRequest);
        } catch {
          // Token refresh failed, purge local tokens
          localStorage.removeItem('civic_access_token');
          localStorage.removeItem('civic_refresh_token');
          localStorage.removeItem('civic_user');
        }
      }
    }
    return Promise.reject(error);
  }
);

// API Service modules
export const authApi = {
  login: async (credentials: { email: string; password: string }) => {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data;
  },
  register: async (userData: { email: string; password: string; full_name: string; phone?: string; role?: string }) => {
    const response = await apiClient.post('/auth/register', userData);
    return response.data;
  },
  getProfile: async (): Promise<User> => {
    const response = await apiClient.get('/auth/me');
    return response.data;
  },
};

export const complaintsApi = {
  list: async (params?: { status_filter?: string; priority_filter?: string }): Promise<Complaint[]> => {
    const response = await apiClient.get('/complaints', { params });
    return response.data;
  },
  getById: async (id: number): Promise<Complaint> => {
    const response = await apiClient.get(`/complaints/${id}`);
    return response.data;
  },
  create: async (data: {
    title: string;
    description: string;
    latitude: number;
    longitude: number;
    address?: string;
    ward?: string;
    category?: string;
    media_urls?: string[];
    voice_recording_url?: string;
  }): Promise<Complaint> => {
    const response = await apiClient.post('/complaints', data);
    return response.data;
  },
  updateStatus: async (id: number, status: string, engineerId?: number) => {
    const response = await apiClient.patch(`/complaints/${id}/status`, null, {
      params: { new_status: status, engineer_id: engineerId },
    });
    return response.data;
  },
};

export const aiApi = {
  preview: async (data: {
    title: string;
    description: string;
    latitude: number;
    longitude: number;
    category?: string;
    media_urls?: string[];
  }): Promise<AIAnalysisResult> => {
    const response = await apiClient.post('/ai/preview', data);
    return response.data;
  },
};

export const digitalTwinApi = {
  getNodes: async (): Promise<InfrastructureNode[]> => {
    const response = await apiClient.get('/digital-twin/nodes');
    return response.data;
  },
  simulate: async (params: {
    rainfall_mm: number;
    drainage_blockage_severity: number;
    power_grid_load_pct: number;
    affected_ward?: string;
  }) => {
    const response = await apiClient.post('/digital-twin/simulate', params);
    return response.data;
  },
};

export const analyticsApi = {
  getOverview: async (): Promise<CityAnalytics> => {
    const response = await apiClient.get('/analytics/overview');
    return response.data;
  },
};
