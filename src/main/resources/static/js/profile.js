/**
 * Smart Student Task Planner - Student Profile & Account Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  if (!auth.requireAuth()) return;
  ui.initCommonLayout();

  loadProfileData();
  setupProfileForm();
  setupPasswordForm();
});

async function loadProfileData() {
  try {
    // 1. Fetch User Profile
    const profileRes = await api.get('/users/profile');
    if (profileRes.success && profileRes.data) {
      renderProfileInfo(profileRes.data);
    }

    // 2. Fetch Academic Stats for overview
    const statsRes = await api.get('/dashboard/stats');
    if (statsRes.success && statsRes.data) {
      renderProfileStats(statsRes.data);
    }
  } catch (err) {
    ui.showToast(err.message, 'error');
  }
}

function renderProfileInfo(user) {
  // Update header card
  document.getElementById('prof-header-name').textContent = user.name || 'Student';
  document.getElementById('prof-header-email').textContent = user.email || '';
  document.getElementById('prof-header-dept').textContent = user.department || 'Computer Science';
  document.getElementById('prof-header-sem').textContent = user.semester || 'Semester 5';
  
  if (user.createdAt) {
    document.getElementById('prof-member-since').textContent = 'Joined ' + ui.formatDate(user.createdAt);
  }

  // Large avatar initials
  const initials = (user.name || 'Student')
    .split(' ')
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
  document.getElementById('prof-avatar-initials').textContent = initials;

  // Fill Edit Profile Form Inputs
  document.getElementById('prof-input-name').value = user.name || '';
  document.getElementById('prof-input-dept').value = user.department || '';
  document.getElementById('prof-input-sem').value = user.semester || '';
  document.getElementById('prof-input-email').value = user.email || '';
}

function renderProfileStats(stats) {
  document.getElementById('prof-stat-total').textContent = stats.totalTasks || 0;
  document.getElementById('prof-stat-completed').textContent = stats.completedTasks || 0;
  document.getElementById('prof-stat-rate').textContent = `${stats.completionPercentage || 0}%`;
  document.getElementById('prof-stat-overdue').textContent = stats.overdueTasks || 0;
}

function setupProfileForm() {
  const form = document.getElementById('profile-edit-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = document.getElementById('prof-input-name').value.trim();
    const department = document.getElementById('prof-input-dept').value.trim();
    const semester = document.getElementById('prof-input-sem').value.trim();

    if (!name) {
      ui.showToast('Name cannot be empty', 'error');
      return;
    }

    try {
      const res = await api.put('/users/profile', { name, department, semester });
      if (res.success && res.data) {
        ui.showToast('Profile updated successfully! ✨', 'success');
        
        // Update cached session in localStorage
        const current = auth.getUser() || {};
        current.name = res.data.name;
        current.department = res.data.department;
        current.semester = res.data.semester;
        localStorage.setItem(CONFIG.USER_KEY, JSON.stringify(current));

        renderProfileInfo(res.data);
        auth.renderStudentContext();
      }
    } catch (err) {
      ui.showToast(err.message, 'error');
    }
  });
}

function setupPasswordForm() {
  const form = document.getElementById('password-change-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const currentPassword = document.getElementById('pwd-current').value;
    const newPassword = document.getElementById('pwd-new').value;
    const confirmPassword = document.getElementById('pwd-confirm').value;

    if (!currentPassword || !newPassword || !confirmPassword) {
      ui.showToast('Please fill all password fields', 'error');
      return;
    }

    if (newPassword.length < 6) {
      ui.showToast('New password must be at least 6 characters', 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      ui.showToast('New passwords do not match', 'error');
      return;
    }

    try {
      const res = await api.put('/users/profile/password', {
        currentPassword,
        newPassword,
        confirmPassword
      });

      if (res.success) {
        ui.showToast('Password changed successfully! 🔒', 'success');
        form.reset();
      }
    } catch (err) {
      ui.showToast(err.message, 'error');
    }
  });
}
