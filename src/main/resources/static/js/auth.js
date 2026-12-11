/**
 * Smart Student Task Planner - Authentication & Session Management
 */

const auth = (() => {

  function setSession(authData) {
    if (authData.token) {
      localStorage.setItem(CONFIG.TOKEN_KEY, authData.token);
    }
    const user = {
      id: authData.id,
      name: authData.name,
      email: authData.email,
      department: authData.department,
      semester: authData.semester,
      role: authData.role
    };
    localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(user));
  }

  function getUser() {
    const raw = localStorage.getItem(CONFIG.USER_KEY);
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function isAuthenticated() {
    return !!localStorage.getItem(CONFIG.TOKEN_KEY);
  }

  function clearSession() {
    localStorage.removeItem(CONFIG.TOKEN_KEY);
    localStorage.removeItem(CONFIG.USER_KEY);
  }

  function requireAuth() {
    if (!isAuthenticated()) {
      window.location.href = 'login.html';
      return false;
    }
    return true;
  }

  function redirectIfAuthenticated() {
    if (isAuthenticated()) {
      window.location.href = 'dashboard.html';
      return true;
    }
    return false;
  }

  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    if (res.success && res.data) {
      setSession(res.data);
      return res.data;
    }
    throw new Error(res.message || 'Login failed');
  }

  async function register(studentData) {
    const res = await api.post('/auth/register', studentData);
    if (res.success && res.data) {
      setSession(res.data);
      return res.data;
    }
    throw new Error(res.message || 'Registration failed');
  }

  function logout() {
    clearSession();
    window.location.href = 'login.html';
  }

  function renderStudentContext() {
    const user = getUser();
    if (!user) return;

    // Fill sidebar student details
    const nameEls = document.querySelectorAll('.sidebar-student-name, .student-name-text');
    nameEls.forEach(el => el.textContent = user.name || 'Student');

    const deptEls = document.querySelectorAll('.sidebar-student-dept, .student-dept-text');
    deptEls.forEach(el => el.textContent = user.department || 'Computer Science');

    // Fill avatar initials
    const initials = (user.name || 'Student')
      .split(' ')
      .map(n => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

    const avatarEls = document.querySelectorAll('.student-avatar, .user-avatar-circle');
    avatarEls.forEach(el => el.textContent = initials);
  }

  return {
    setSession,
    getUser,
    isAuthenticated,
    clearSession,
    requireAuth,
    redirectIfAuthenticated,
    login,
    register,
    logout,
    renderStudentContext
  };
})();
