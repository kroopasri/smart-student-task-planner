/**
 * Smart Student Task Planner - Configuration Module
 * Automatically detects whether app is running via Spring Boot or standalone frontend
 */

const CONFIG = (() => {
  const isDirectBackend = window.location.port === '8080' || 
    (window.location.protocol.startsWith('http') && !window.location.port);

  // If running directly on port 8080, use relative '/api'
  // If running on Live Server (e.g. 5500) or file://, use 'http://localhost:8080/api'
  const API_BASE_URL = isDirectBackend 
    ? `${window.location.origin}/api` 
    : 'http://localhost:8080/api';

  return {
    API_BASE_URL,
    TOKEN_KEY: 'sstp_jwt_token',
    USER_KEY: 'sstp_student_user',
    APP_NAME: 'Smart Student Task Planner'
  };
})();
