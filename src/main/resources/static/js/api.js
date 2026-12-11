/**
 * Smart Student Task Planner - Unified HTTP API Client
 */

const api = (() => {

  const getToken = () => localStorage.getItem(CONFIG.TOKEN_KEY);

  async function request(endpoint, options = {}) {
    const url = endpoint.startsWith('http') ? endpoint : `${CONFIG.API_BASE_URL}${endpoint}`;
    
    const headers = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      ...options.headers
    };

    const token = getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
      ...options,
      headers
    };

    try {
      const response = await fetch(url, config);

      // Handle 401 Unauthorized: token expired or missing
      if (response.status === 401) {
        localStorage.removeItem(CONFIG.TOKEN_KEY);
        localStorage.removeItem(CONFIG.USER_KEY);
        
        // Only redirect if not already on login or register page
        const path = window.location.pathname;
        if (!path.endsWith('login.html') && !path.endsWith('register.html')) {
          window.location.href = 'login.html';
        }
        throw new Error('Your session has expired. Please log in again.');
      }

      const isJson = response.headers.get('content-type')?.includes('application/json');
      const data = isJson ? await response.json() : null;

      if (!response.ok) {
        const errorMsg = data?.message || data?.error || `Request failed with status ${response.status}`;
        throw new Error(errorMsg);
      }

      return data;
    } catch (err) {
      if (err.name === 'TypeError' && err.message.includes('fetch')) {
        throw new Error('Could not connect to the backend server. Please verify Spring Boot is running on port 8080.');
      }
      throw err;
    }
  }

  return {
    get: (endpoint, options = {}) => request(endpoint, { method: 'GET', ...options }),
    post: (endpoint, body, options = {}) => request(endpoint, { method: 'POST', body: JSON.stringify(body), ...options }),
    put: (endpoint, body, options = {}) => request(endpoint, { method: 'PUT', body: JSON.stringify(body), ...options }),
    patch: (endpoint, body, options = {}) => request(endpoint, { method: 'PATCH', body: JSON.stringify(body), ...options }),
    delete: (endpoint, options = {}) => request(endpoint, { method: 'DELETE', ...options })
  };
})();
