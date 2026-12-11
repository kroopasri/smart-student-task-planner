/**
 * Smart Student Task Planner - Tasks Page Management Logic
 */

let currentTasks = [];
let activeFilters = {
  search: '',
  status: '',
  priority: '',
  category: '',
  subject: '',
  sortBy: 'dueDate',
  sortDir: 'asc'
};
let editingTaskId = null;

document.addEventListener('DOMContentLoaded', () => {
  if (!auth.requireAuth()) return;
  ui.initCommonLayout();

  initViewMode();
  setupFilterListeners();
  setupTaskModal();
  loadSubjects();

  // Check URL query parameters (e.g. ?edit=5 or ?status=OVERDUE)
  const urlParams = new URLSearchParams(window.location.search);
  const editId = urlParams.get('edit');
  if (editId) {
    openEditTaskModal(editId);
  }

  const statusParam = urlParams.get('status');
  if (statusParam) {
    const statusSelect = document.getElementById('filter-status');
    if (statusSelect) {
      statusSelect.value = statusParam;
      activeFilters.status = statusParam;
    }
  }

  loadTasks();
});

// View Mode (Grid vs Table)
function initViewMode() {
  const savedMode = localStorage.getItem('sstp_view_mode') || 'grid';
  setViewMode(savedMode);

  document.getElementById('view-grid-btn')?.addEventListener('click', () => setViewMode('grid'));
  document.getElementById('view-table-btn')?.addEventListener('click', () => setViewMode('table'));
}

function setViewMode(mode) {
  localStorage.setItem('sstp_view_mode', mode);
  const gridContainer = document.getElementById('tasks-grid-container');
  const tableContainer = document.getElementById('tasks-table-container');
  const gridBtn = document.getElementById('view-grid-btn');
  const tableBtn = document.getElementById('view-table-btn');

  if (mode === 'table') {
    gridContainer?.classList.add('hidden');
    tableContainer?.classList.remove('hidden');
    tableBtn?.classList.add('active');
    gridBtn?.classList.remove('active');
  } else {
    tableContainer?.classList.add('hidden');
    gridContainer?.classList.remove('hidden');
    gridBtn?.classList.add('active');
    tableBtn?.classList.remove('active');
  }
}

// Load Distinct Subjects for Filter Dropdown
async function loadSubjects() {
  try {
    const res = await api.get('/tasks/subjects');
    if (res.success && res.data) {
      const select = document.getElementById('filter-subject');
      if (select) {
        select.innerHTML = '<option value="">All Subjects</option>' +
          res.data.map(subj => `<option value="${escapeHtml(subj)}">${escapeHtml(subj)}</option>`).join('');
      }
    }
  } catch (e) {
    console.error('Failed to load subjects', e);
  }
}

// Fetch Tasks with Current Filters
async function loadTasks() {
  const grid = document.getElementById('tasks-grid-container');
  const tableBody = document.getElementById('tasks-table-body');

  try {
    const query = new URLSearchParams();
    if (activeFilters.status) query.append('status', activeFilters.status);
    if (activeFilters.priority) query.append('priority', activeFilters.priority);
    if (activeFilters.category) query.append('category', activeFilters.category);
    if (activeFilters.subject) query.append('subject', activeFilters.subject);
    if (activeFilters.search) query.append('search', activeFilters.search);
    if (activeFilters.sortBy) query.append('sortBy', activeFilters.sortBy);
    if (activeFilters.sortDir) query.append('sortDir', activeFilters.sortDir);

    const res = await api.get(`/tasks?${query.toString()}`);
    if (res.success) {
      currentTasks = res.data || [];
      renderTasks(currentTasks);
      updateTaskCountBadge(currentTasks.length);
    }
  } catch (err) {
    ui.showToast(err.message, 'error');
  }
}

function updateTaskCountBadge(count) {
  const el = document.getElementById('tasks-count-badge');
  if (el) el.textContent = `${count} task${count === 1 ? '' : 's'}`;
}

// Render Tasks in Grid and Table Views
function renderTasks(tasks) {
  const gridContainer = document.getElementById('tasks-grid-container');
  const tableBody = document.getElementById('tasks-table-body');

  if (tasks.length === 0) {
    const emptyHtml = `
      <div class="empty-state" style="grid-column: 1 / -1; width: 100%;">
        <i class="far fa-clipboard empty-state-icon"></i>
        <h3 class="empty-state-title">No tasks found</h3>
        <p style="font-size: 0.9rem; margin-bottom: 16px;">Try adjusting your filters or search keywords, or create a new task.</p>
        <button class="btn btn-primary btn-sm" onclick="openCreateTaskModal()">
          <i class="fas fa-plus"></i> Add New Task
        </button>
      </div>
    `;
    if (gridContainer) gridContainer.innerHTML = emptyHtml;
    if (tableBody) tableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; padding: 30px;">No tasks found</td></tr>`;
    return;
  }

  // 1. Grid Rendering
  if (gridContainer) {
    gridContainer.innerHTML = tasks.map(task => {
      const isCompleted = task.status === 'COMPLETED';
      const isOverdue = task.overdue;

      let priorityClass = 'badge-medium';
      if (task.priority === 'HIGH') priorityClass = 'badge-high';
      if (task.priority === 'LOW') priorityClass = 'badge-low';

      let statusBadgeClass = 'badge-pending';
      if (isCompleted) statusBadgeClass = 'badge-completed';
      else if (task.status === 'IN_PROGRESS') statusBadgeClass = 'badge-in_progress';

      let cardClasses = ['task-item-card'];
      if (isCompleted) cardClasses.push('is-completed');
      if (isOverdue && !isCompleted) cardClasses.push('is-overdue');

      return `
        <div class="${cardClasses.join(' ')}" id="task-card-${task.id}">
          <div class="task-card-header">
            <button class="task-checkbox-btn" onclick="toggleTaskStatus(${task.id}, '${task.status}')" title="${isCompleted ? 'Mark Pending' : 'Mark Completed'}">
              <i class="fas fa-check"></i>
            </button>
            <div class="task-title-area">
              <span class="task-subject-tag"><i class="fas fa-book"></i> ${escapeHtml(task.subject)}</span>
              <h4 class="task-title">${escapeHtml(task.title)}</h4>
            </div>
          </div>
          
          ${task.description ? `<p class="task-description">${escapeHtml(task.description)}</p>` : ''}
          
          <div class="task-card-meta">
            <span class="badge ${priorityClass}">${task.priority}</span>
            <span class="badge ${statusBadgeClass}">${task.status.replace('_', ' ')}</span>
            <span class="task-due-badge ${isOverdue ? 'badge-overdue' : ''}">
              <i class="far fa-clock"></i> ${task.urgencyBadge}
            </span>
            <div class="task-card-actions">
              <button class="task-action-btn" onclick="openEditTaskModal(${task.id})" title="Edit Task">
                <i class="fas fa-pencil-alt"></i>
              </button>
              <button class="task-action-btn btn-delete" onclick="confirmDeleteTask(${task.id}, '${escapeHtml(task.title)}')" title="Delete Task">
                <i class="fas fa-trash-alt"></i>
              </button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }

  // 2. Table Rendering
  if (tableBody) {
    tableBody.innerHTML = tasks.map(task => {
      const isCompleted = task.status === 'COMPLETED';
      let priorityClass = task.priority === 'HIGH' ? 'badge-high' : (task.priority === 'MEDIUM' ? 'badge-medium' : 'badge-low');
      let statusBadgeClass = isCompleted ? 'badge-completed' : (task.status === 'IN_PROGRESS' ? 'badge-in_progress' : 'badge-pending');

      return `
        <tr>
          <td style="width: 40px;">
            <button class="task-checkbox-btn" onclick="toggleTaskStatus(${task.id}, '${task.status}')">
              <i class="fas fa-check"></i>
            </button>
          </td>
          <td>
            <div style="font-weight: 600; ${isCompleted ? 'text-decoration: line-through; color: var(--text-muted);' : ''}">${escapeHtml(task.title)}</div>
            ${task.description ? `<div style="font-size: 0.76rem; color: var(--text-light); max-width: 300px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${escapeHtml(task.description)}</div>` : ''}
          </td>
          <td><span class="badge" style="background: #F1F5F9; color: var(--text-main);">${escapeHtml(task.subject)}</span></td>
          <td>${task.category}</td>
          <td>
            <div>${ui.formatDate(task.dueDate)}</div>
            <span style="font-size: 0.74rem; color: ${task.overdue ? '#EF4444' : 'var(--text-light)'}; font-weight: 600;">${task.urgencyBadge}</span>
          </td>
          <td><span class="badge ${priorityClass}">${task.priority}</span></td>
          <td>
            <div style="display: flex; gap: 8px;">
              <button class="task-action-btn" onclick="openEditTaskModal(${task.id})"><i class="fas fa-pencil-alt"></i></button>
              <button class="task-action-btn btn-delete" onclick="confirmDeleteTask(${task.id}, '${escapeHtml(task.title)}')"><i class="fas fa-trash-alt"></i></button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }
}

// Toggle Task Status (Completed <-> Pending)
async function toggleTaskStatus(taskId, currentStatus) {
  const newStatus = currentStatus === 'COMPLETED' ? 'PENDING' : 'COMPLETED';
  try {
    const res = await api.patch(`/tasks/${taskId}/status`, { status: newStatus });
    if (res.success) {
      if (newStatus === 'COMPLETED') {
        ui.showToast('Task marked as completed! 🌟', 'success');
      } else {
        ui.showToast('Task moved back to pending', 'info');
      }
      loadTasks();
    }
  } catch (err) {
    ui.showToast(err.message, 'error');
  }
}

// Delete Task with Confirmation
function confirmDeleteTask(taskId, title) {
  ui.confirmDialog(
    'Delete Task',
    `Are you sure you want to permanently delete "${title}"? This action cannot be undone.`,
    async () => {
      try {
        const res = await api.delete(`/tasks/${taskId}`);
        if (res.success) {
          ui.showToast('Task deleted successfully', 'info');
          loadTasks();
          loadSubjects();
        }
      } catch (err) {
        ui.showToast(err.message, 'error');
      }
    },
    'Delete Task',
    true
  );
}

// Setup Filters & Search Listeners
function setupFilterListeners() {
  const searchInput = document.getElementById('search-input');
  const clearSearchBtn = document.getElementById('btn-clear-search');

  let debounceTimer;
  searchInput?.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    const val = e.target.value.trim();
    if (clearSearchBtn) {
      clearSearchBtn.classList.toggle('visible', val.length > 0);
    }
    debounceTimer = setTimeout(() => {
      activeFilters.search = val;
      loadTasks();
    }, 300);
  });

  clearSearchBtn?.addEventListener('click', () => {
    searchInput.value = '';
    clearSearchBtn.classList.remove('visible');
    activeFilters.search = '';
    loadTasks();
  });

  document.getElementById('filter-status')?.addEventListener('change', (e) => {
    activeFilters.status = e.target.value;
    loadTasks();
  });

  document.getElementById('filter-priority')?.addEventListener('change', (e) => {
    activeFilters.priority = e.target.value;
    loadTasks();
  });

  document.getElementById('filter-category')?.addEventListener('change', (e) => {
    activeFilters.category = e.target.value;
    loadTasks();
  });

  document.getElementById('filter-subject')?.addEventListener('change', (e) => {
    activeFilters.subject = e.target.value;
    loadTasks();
  });

  document.getElementById('sort-by')?.addEventListener('change', (e) => {
    activeFilters.sortBy = e.target.value;
    loadTasks();
  });

  document.getElementById('btn-reset-filters')?.addEventListener('click', () => {
    activeFilters = {
      search: '',
      status: '',
      priority: '',
      category: '',
      subject: '',
      sortBy: 'dueDate',
      sortDir: 'asc'
    };

    if (searchInput) searchInput.value = '';
    document.getElementById('filter-status').value = '';
    document.getElementById('filter-priority').value = '';
    document.getElementById('filter-category').value = '';
    document.getElementById('filter-subject').value = '';
    document.getElementById('sort-by').value = 'dueDate';

    loadTasks();
  });
}

// Modal Handlers (Create & Edit)
function setupTaskModal() {
  const form = document.getElementById('task-modal-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const title = document.getElementById('modal-task-title').value.trim();
    const subject = document.getElementById('modal-task-subject').value.trim();
    const category = document.getElementById('modal-task-category').value;
    const dueDate = document.getElementById('modal-task-due').value;
    const priority = document.getElementById('modal-task-priority').value;
    const status = document.getElementById('modal-task-status').value;
    const description = document.getElementById('modal-task-desc').value.trim();

    if (!title || !subject || !dueDate) {
      ui.showToast('Please fill in required fields', 'error');
      return;
    }

    const payload = {
      title,
      subject,
      category,
      dueDate,
      priority,
      status,
      description
    };

    try {
      if (editingTaskId) {
        // PUT update
        const res = await api.put(`/tasks/${editingTaskId}`, payload);
        if (res.success) {
          ui.showToast('Task updated successfully! ✨', 'success');
        }
      } else {
        // POST create
        const res = await api.post('/tasks', payload);
        if (res.success) {
          ui.showToast('New task added successfully! 🚀', 'success');
        }
      }

      ui.closeModal('task-modal');
      form.reset();
      editingTaskId = null;
      loadTasks();
      loadSubjects();
    } catch (err) {
      ui.showToast(err.message, 'error');
    }
  });
}

function openCreateTaskModal() {
  editingTaskId = null;
  const form = document.getElementById('task-modal-form');
  if (form) form.reset();

  document.getElementById('task-modal-title').textContent = 'Add New Task';
  document.getElementById('task-modal-submit-btn').textContent = 'Create Task';

  // Set default due date to tomorrow at 5:00 PM
  const dueInput = document.getElementById('modal-task-due');
  if (dueInput) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(17, 0, 0, 0);
    dueInput.value = ui.toDateTimeInputValue(tomorrow);
  }

  ui.openModal('task-modal');
}

async function openEditTaskModal(taskId) {
  try {
    const res = await api.get(`/tasks/${taskId}`);
    if (res.success && res.data) {
      const task = res.data;
      editingTaskId = task.id;

      document.getElementById('task-modal-title').textContent = 'Edit Task';
      document.getElementById('task-modal-submit-btn').textContent = 'Save Changes';

      document.getElementById('modal-task-title').value = task.title || '';
      document.getElementById('modal-task-subject').value = task.subject || '';
      document.getElementById('modal-task-category').value = task.category || 'ASSIGNMENT';
      document.getElementById('modal-task-due').value = ui.toDateTimeInputValue(task.dueDate);
      document.getElementById('modal-task-priority').value = task.priority || 'MEDIUM';
      document.getElementById('modal-task-status').value = task.status || 'PENDING';
      document.getElementById('modal-task-desc').value = task.description || '';

      ui.openModal('task-modal');
    }
  } catch (err) {
    ui.showToast(err.message, 'error');
  }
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
