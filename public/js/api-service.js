/**
 * API Service with Offline Support for MailMuse AI
 */

const ApiService = (() => {
  const API_BASE_URL = '/api';
  let authToken = localStorage.getItem('authToken');

  /**
   * Check if the device is online
   * @returns {boolean} - True if online, false if offline
   */
  const isOnline = () => navigator.onLine;

  /**
   * Set the authentication token
   * @param {string} token - JWT token
   */
  const setAuthToken = (token) => {
    authToken = token;
    localStorage.setItem('authToken', token);
  };

  /**
   * Clear the authentication token
   */
  const clearAuthToken = () => {
    authToken = null;
    localStorage.removeItem('authToken');
  };

  /**
   * Make an API request with offline support
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Fetch options
   * @returns {Promise} - Resolves with the response data
   */
  const apiRequest = async (endpoint, options = {}) => {
    const url = `${API_BASE_URL}${endpoint}`;
    const defaultOptions = {
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { 'Authorization': `Bearer ${authToken}` } : {})
      }
    };

    const fetchOptions = { ...defaultOptions, ...options };
    
    // If we're online, try the network request
    if (isOnline()) {
      try {
        const response = await fetch(url, fetchOptions);
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(errorData.message || `API error: ${response.status}`);
        }
        
        const data = await response.json();
        
        // Cache successful GET responses for offline use
        if (fetchOptions.method === 'GET' || !fetchOptions.method) {
          try {
            // Determine the appropriate store based on the endpoint
            let storeName;
            if (endpoint.includes('/users/profile')) {
              storeName = 'userProfile';
              await IDBService.saveItem(storeName, { id: 'current', ...data });
            } else if (endpoint.includes('/tones')) {
              storeName = 'tones';
              await IDBService.saveItem(storeName, { id: 'all', tones: data });
            } else if (endpoint.includes('/responses/history')) {
              storeName = 'responses';
              // For response history, we store each item individually
              if (Array.isArray(data)) {
                for (const item of data) {
                  await IDBService.saveItem(storeName, item);
                }
              }
            }
          } catch (cacheError) {
            console.error('Failed to cache response:', cacheError);
          }
        }
        
        return data;
      } catch (error) {
        console.error('API request failed:', error);
        throw error;
      }
    } else {
      // We're offline, try to get data from IndexedDB
      console.log('Offline mode: Fetching from cache');
      
      // Only support GET requests in offline mode
      if (fetchOptions.method && fetchOptions.method !== 'GET') {
        // For non-GET requests in offline mode, we queue them for later
        // This is a simplified implementation - a real solution would use Background Sync API
        console.log('Offline mode: Cannot perform non-GET requests');
        throw new Error('Cannot perform this action while offline');
      }
      
      // Determine which store to use based on the endpoint
      if (endpoint.includes('/users/profile')) {
        const cachedProfile = await IDBService.getItem('userProfile', 'current');
        if (cachedProfile) {
          return cachedProfile;
        }
      } else if (endpoint.includes('/tones')) {
        const cachedTones = await IDBService.getItem('tones', 'all');
        if (cachedTones) {
          return cachedTones.tones;
        }
      } else if (endpoint.includes('/responses/history')) {
        const cachedResponses = await IDBService.getAllItems('responses');
        if (cachedResponses) {
          return cachedResponses;
        }
      }
      
      throw new Error('No cached data available for this request while offline');
    }
  };

  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Promise} - Resolves with the registration response
   */
  const register = async (userData) => {
    return apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData)
    });
  };

  /**
   * Login a user
   * @param {Object} credentials - User login credentials
   * @returns {Promise} - Resolves with the login response
   */
  const login = async (credentials) => {
    const response = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    });
    
    if (response.token) {
      setAuthToken(response.token);
    }
    
    return response;
  };

  /**
   * Logout the current user
   */
  const logout = () => {
    clearAuthToken();
  };

  /**
   * Get the current user's profile
   * @returns {Promise} - Resolves with the user profile
   */
  const getUserProfile = async () => {
    return apiRequest('/users/profile');
  };

  /**
   * Get available email tones
   * @returns {Promise} - Resolves with the available tones
   */
  const getTones = async () => {
    return apiRequest('/tones');
  };

  /**
   * Generate an AI response
   * @param {Object} requestData - Generation request data
   * @returns {Promise} - Resolves with the generated response
   */
  const generateResponse = async (requestData) => {
    return apiRequest('/ai/generate', {
      method: 'POST',
      body: JSON.stringify(requestData)
    });
  };

  /**
   * Get response history
   * @returns {Promise} - Resolves with the response history
   */
  const getResponseHistory = async () => {
    return apiRequest('/responses/history');
  };

  // Public API
  return {
    setAuthToken,
    clearAuthToken,
    register,
    login,
    logout,
    getUserProfile,
    getTones,
    generateResponse,
    getResponseHistory,
    isOnline
  };
})();