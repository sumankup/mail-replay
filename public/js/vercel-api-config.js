// API Configuration for Vercel deployment
const API_CONFIG = {
  // Replace this URL with your actual backend API URL
  // For example: https://mailmuse-api.herokuapp.com or https://api.mailmuse.com
  BASE_URL: "https://your-backend-api.com",
  
  // API endpoints
  ENDPOINTS: {
    AUTH: "/api/auth",
    USERS: "/api/users",
    TONES: "/api/tones",
    AI: "/api/ai",
    HISTORY: "/api/history"
  },
  
  // Helper function to get full endpoint URL
  getUrl: function(endpoint) {
    return this.BASE_URL + this.ENDPOINTS[endpoint];
  },
  
  // Default request headers
  getHeaders: function(token = null) {
    const headers = {
      'Content-Type': 'application/json'
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    return headers;
  }
};

// Example usage:
// 
// // Authentication
// fetch(API_CONFIG.getUrl('AUTH') + '/login', {
//   method: 'POST',
//   headers: API_CONFIG.getHeaders(),
//   body: JSON.stringify({ email, password })
// })
// 
// // Protected route with token
// const token = localStorage.getItem('token');
// fetch(API_CONFIG.getUrl('AI') + '/generate', {
//   method: 'POST',
//   headers: API_CONFIG.getHeaders(token),
//   body: JSON.stringify({ prompt })
// })

export default API_CONFIG;