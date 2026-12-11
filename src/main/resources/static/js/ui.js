/**
 * Smart Student Task Planner - UI Helpers, Toast Notifications & Modals
 */

const ui = (() => {

  // Create Toast Container if not present
  function getToastContainer() {
    let container = document.getElementById('app-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'app-toast-container';
      container.className = 'toast-container';
      document.body.appendChild(container);
    }
    return container;
  }

  function showToast(message, type = 'info', duration = 4000) {
    const container = getToastContainer();
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    let iconClass = 'fa-info-circle';
    if (type === 'success') iconClass = 'fa-check-circle';
    if (type === 'error') iconClass = 'fa-exclamation-triangle';

    toast.innerHTML = `
      <i class="fas ${iconClass} toast-icon"></i>
      <span class="toast-message">${escapeHtml(message)}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>"']/g, m => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[m]));
  }

  function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.add('active');
      document.body.style.overflow = 'hidden';
    }
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
      modal.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  // Setup Global Modal Dismiss on backdrop click & ESC key
  function initModalDismissals() {
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('modal-overlay')) {
        e.target.classList.remove('active');
        document.body.style.overflow = '';
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const activeModal = document.querySelector('.modal-overlay.active');
        if (activeModal) {
          activeModal.classList.remove('active');
          document.body.style.overflow = '';
        }
      }
    });
  }

  // Generic Confirmation Modal
  function confirmDialog(title, message, onConfirm, confirmBtnText = 'Confirm', isDanger = false) {
    let confirmModal = document.getElementById('global-confirm-modal');
    if (!confirmModal) {
      confirmModal = document.createElement('div');
      confirmModal.id = 'global-confirm-modal';
      confirmModal.className = 'modal-overlay';
      confirmModal.innerHTML = `
        <div class="modal-content" style="max-width: 440px;">
          <div class="modal-header">
            <h3 class="modal-title" id="confirm-title">Confirm Action</h3>
            <button class="modal-close" onclick="ui.closeModal('global-confirm-modal')">
              <i class="fas fa-times"></i>
            </button>
          </div>
          <div class="modal-body">
            <p id="confirm-message" style="color: var(--text-muted); font-size: 0.95rem;"></p>
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" onclick="ui.closeModal('global-confirm-modal')">Cancel</button>
            <button type="button" id="confirm-action-btn" class="btn btn-primary">Confirm</button>
          </div>
        </div>
      `;
      document.body.appendChild(confirmModal);
    }

    document.getElementById('confirm-title').textContent = title;
    document.getElementById('confirm-message').textContent = message;

    const actionBtn = document.getElementById('confirm-action-btn');
    actionBtn.textContent = confirmBtnText;
    actionBtn.className = isDanger ? 'btn btn-danger' : 'btn btn-primary';

    actionBtn.onclick = () => {
      closeModal('global-confirm-modal');
      if (typeof onConfirm === 'function') {
        onConfirm();
      }
    };

    openModal('global-confirm-modal');
  }

  // Format Date: e.g. "Oct 15, 2026"
  function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  // Format Date and Time: e.g. "Oct 15, 2026, 4:30 PM"
  function formatDateTime(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  }

  // Convert LocalDateTime string to datetime-local input value (YYYY-MM-DDTHH:MM)
  function toDateTimeInputValue(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  // Setup common layout interactive behaviors (sidebar toggle, logout, date display)
  function initCommonLayout() {
    // 1. Mobile sidebar toggle
    const toggleBtn = document.querySelector('.btn-sidebar-toggle');
    const sidebar = document.querySelector('.app-sidebar');
    let backdrop = document.querySelector('.sidebar-backdrop');

    if (!backdrop && sidebar) {
      backdrop = document.createElement('div');
      backdrop.className = 'sidebar-backdrop';
      document.body.appendChild(backdrop);

      backdrop.addEventListener('click', () => {
        sidebar.classList.remove('open');
        backdrop.classList.remove('active');
      });
    }

    if (toggleBtn && sidebar) {
      toggleBtn.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        if (backdrop) backdrop.classList.toggle('active');
      });
    }

    // 2. Global Header Date Badge
    const headerDateEl = document.querySelector('.header-date-badge span');
    if (headerDateEl) {
      const today = new Date();
      headerDateEl.textContent = today.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    }

    // 3. Global Logout button
    const logoutBtns = document.querySelectorAll('.btn-logout-action, .btn-logout-icon');
    logoutBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        confirmDialog(
          'Sign Out',
          'Are you sure you want to end your session?',
          () => auth.logout(),
          'Sign Out',
          true
        );
      });
    });

    // 4. Student context in sidebar
    auth.renderStudentContext();

    // 5. Initialize modal click listeners
    initModalDismissals();
  }

  return {
    showToast,
    openModal,
    closeModal,
    confirmDialog,
    formatDate,
    formatDateTime,
    toDateTimeInputValue,
    initCommonLayout
  };
})();
