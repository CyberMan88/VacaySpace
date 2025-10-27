// API client for vacation management system

const API_BASE = '/api';

// Auth token management
let authToken: string | null = localStorage.getItem('authToken');

export function setAuthToken(token: string | null) {
  authToken = token;
  if (token) {
    localStorage.setItem('authToken', token);
  } else {
    localStorage.removeItem('authToken');
  }
}

export function getAuthToken() {
  return authToken;
}

// API request helper
async function apiRequest(url: string, options: RequestInit = {}): Promise<any> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...options.headers as Record<string, string>
  };

  if (authToken) {
    headers['Authorization'] = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_BASE}${url}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: 'An error occurred' }));
    throw new Error(errorData.error || 'An error occurred');
  }

  return response.json();
}

// Auth API
export const authAPI = {
  async register(data: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
  }) {
    const response = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    
    if (response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  },

  async login(data: { email: string; password: string }) {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data)
    });
    
    if (response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  },

  async getCurrentUser() {
    return apiRequest('/auth/me');
  },

  logout() {
    setAuthToken(null);
  }
};

// Vacations API
export const vacationsAPI = {
  async getAll() {
    return apiRequest('/vacations');
  },

  async getById(id: string) {
    return apiRequest(`/vacations/${id}`);
  },

  async create(data: FormData) {
    // For FormData, don't set Content-Type header
    const headers: Record<string, string> = {};
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    const response = await fetch(`${API_BASE}/vacations`, {
      method: 'POST',
      headers,
      body: data
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'An error occurred' }));
      throw new Error(errorData.error || 'An error occurred');
    }

    return response.json();
  },

  async update(id: string, data: FormData) {
    const headers: Record<string, string> = {};
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    const response = await fetch(`${API_BASE}/vacations/${id}`, {
      method: 'PUT',
      headers,
      body: data
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: 'An error occurred' }));
      throw new Error(errorData.error || 'An error occurred');
    }

    return response.json();
  },

  async delete(id: string) {
    return apiRequest(`/vacations/${id}`, {
      method: 'DELETE'
    });
  },

  async like(id: string) {
    return apiRequest(`/vacations/${id}/like`, {
      method: 'POST'
    });
  },

  async unlike(id: string) {
    return apiRequest(`/vacations/${id}/like`, {
      method: 'DELETE'
    });
  }
};

// Countries API
export const countriesAPI = {
  async getAll() {
    return apiRequest('/countries');
  }
};