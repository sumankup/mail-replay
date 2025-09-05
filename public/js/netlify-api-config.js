/**
 * Netlify API Configuration
 * 
 * This file configures the API endpoints for the Netlify deployment.
 * Update the BASE_URL to point to your deployed backend API.
 */

const API_CONFIG = {
  // Replace this URL with your deployed backend API URL
  BASE_URL: 'https://your-backend-api-url.com',
  
  // API endpoints
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/api/auth/login',
      REGISTER: '/api/auth/register',
      LOGOUT: '/api/auth/logout',
      REFRESH: '/api/auth/refresh',
      PROFILE: '/api/auth/profile'
    },
    USERS: {
      PROFILE: '/api/users/profile',
      PREFERENCES: '/api/users/preferences',
      SESSIONS: '/api/users/sessions'
    },
    TONES: {
      LIST: '/api/tones',
      CREATE: '/api/tones',
      UPDATE: (id) => `/api/tones/${id}`,
      DELETE: (id) => `/api/tones/${id}`
    },
    AI: {
      GENERATE: '/api/ai/generate',
      PROVIDERS: '/api/ai/providers',
      USAGE: '/api/ai/usage'
    },
    HISTORY: {
      LIST: '/api/history',
      SAVE: '/api/history',
      RATE: (id) => `/api/history/${id}/rating`,
      DELETE: (id) => `/api/history/${id}`
    }
  }
};

// Helper function to get full API URL
function getApiUrl(endpoint) {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
}

// Export the configuration
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { API_CONFIG, getApiUrl };
}