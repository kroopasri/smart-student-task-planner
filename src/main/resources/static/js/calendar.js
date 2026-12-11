/**
 * Smart Student Task Planner - Academic Calendar Logic
 */

let calDate = new Date();
let calendarTasks = [];

document.addEventListener('DOMContentLoaded', () => {
  if (!auth.requireAuth()) return;
  ui.initCommonLayout();

  setupCalendarControls();
  setupTaskModal();
  loadCalendarData();
});

function setupCalendarControls() {
  document.getElementById('cal-btn-prev')?.addEventListener('click', () => {
    calDate.setMonth(calDate.getMonth() - 1);
    renderCalendar();
  });

  document.getElementById('cal-btn-next')?.addEventListener('click', () => {
    calDate.setMonth(calDate.getMonth() + 1);
    renderCalendar();
  });

  document.getElementById('cal-btn-today')?.addEventListener('click', () => {
    calDate = new Date();
    renderCalendar();
  });
}

async function loadCalendarData() {
  try {
    const res = await api.get('/tasks');
    if (res.success) {
      calendarTasks = res.data || [];
      renderCalendar();
    }
  } catch (err) {
    ui.showToast(err.message, 'error');
  }
}

function renderCalendar() {
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const year = calDate.getFullYear();
  const month = calDate.getMonth();

  // Set Title (e.g. "October 2026")
  const titleEl = document.getElementById('cal-month-year');
  if (titleEl) {
    titleEl.textContent = `${monthNames[month]} ${year}`;
  }

  const grid = document.getElementById('calendar-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const firstDayIndex = new Date(year, month, 1).getDay(); // 0 is Sunday
  const totalDays = new Date(year, month + 1, 0).getDate();
  const prevMonthTotalDays = new Date(year, month, 0).getDate();

  const today = new Date();
  const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;

  // 1. Previous Month Days Padding
  for (let i = firstDayIndex - 1; i >= 0; i--) {
    const dayNum = prevMonthTotalDays - i;
    const cell = document.createElement('div');
    cell.className = 'cal-day-cell other-month';
    cell.innerHTML = `
      <div class="day-cell-header">
        <span class="day-number">${dayNum}</span>
      </div>
    `;
    grid.appendChild(cell);
  }

  // 2. Current Month Days
  for (let d = 1; d <= totalDays; d++) {
    const isToday = isCurrentMonth && today.getDate() === d;
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

    // Find tasks due on this date
    const dayTasks = calendarTasks.filter(t => {
      if (!t.dueDate) return false;
      const tDate = t.dueDate.split('T')[0];
      return tDate === dateStr;
    });

    const cell = document.createElement('div');
    cell.className = `cal-day-cell ${isToday ? 'is-today' : ''}`;
    
    let tasksHtml = '';
    const maxChips = 3;
    const visibleTasks = dayTasks.slice(0, maxChips);
    const hiddenCount = dayTasks.length - maxChips;

    visibleTasks.forEach(task => {
      const priorityClass = task.priority ? task.priority.toLowerCase() : 'medium';
      const isCompleted = task.status === 'COMPLETED';
      tasksHtml += `
        <div class="cal-task-chip chip-${priorityClass} ${isCompleted ? 'chip-completed' : ''}" 
             onclick="event.stopPropagation(); openEditModalFromCalendar(${task.id})"
             title="${escapeHtml(task.title)} (${task.subject})">
          <span class="chip-dot"></span>
          <span>${escapeHtml(task.title)}</span>
        </div>
      `;
    });

    if (hiddenCount > 0) {
      tasksHtml += `<div class="cal-more-chip">+${hiddenCount} more</div>`;
    }

    cell.innerHTML = `
      <div class="day-cell-header">
        <span class="day-number">${d}</span>
        ${dayTasks.length > 0 ? `<span class="day-task-count">${dayTasks.length} task${dayTasks.length > 1 ? 's' : ''}</span>` : ''}
      </div>
      <div class="cal-tasks-wrapper">
        ${tasksHtml}
      </div>
    `;

    // Clicking day opens task creator pre-filled with this date
    cell.addEventListener('click', () => {
      openCreateTaskForDate(dateStr);
    });

    grid.appendChild(cell);
  }

  // 3. Next Month Days Padding to complete grid
  const totalGridCells = firstDayIndex + totalDays;
  const remainingCells = (totalGridCells % 7 === 0) ? 0 : 7 - (totalGridCells % 7);

  for (let n = 1; n <= remainingCells; n++) {
    const cell = document.createElement('div');
    cell.className = 'cal-day-cell other-month';
    cell.innerHTML = `
      <div class="day-cell-header">
        <span class="day-number">${n}</span>
      </div>
    `;
    grid.appendChild(cell);
  }
}

function openCreateTaskForDate(dateStr) {
  const form = document.getElementById('task-modal-form');
  if (form) form.reset();

  document.getElementById('task-modal-title').textContent = 'Add Task for ' + dateStr;
  document.getElementById('task-modal-submit-btn').textContent = 'Create Task';

  const dueInput = document.getElementById('modal-task-due');
  if (dueInput) {
    dueInput.value = `${dateStr}T17:00`;
  }

  ui.openModal('task-modal');
}

async function openEditModalFromCalendar(taskId) {
  try {
    const res = await api.get(`/tasks/${taskId}`);
    if (res.success && res.data) {
      const task = res.data;
      document.getElementById('task-modal-title').textContent = 'Edit Task';
      document.getElementById('task-modal-submit-btn').textContent = 'Save Changes';

      document.getElementById('modal-task-title').value = task.title || '';
      document.getElementById('modal-task-subject').value = task.subject || '';
      document.getElementById('modal-task-category').value = task.category || 'ASSIGNMENT';
      document.getElementById('modal-task-due').value = ui.toDateTimeInputValue(task.dueDate);
      document.getElementById('modal-task-priority').value = task.priority || 'MEDIUM';
      document.getElementById('modal-task-status').value = task.status || 'PENDING';
      document.getElementById('modal-task-desc').value = task.description || '';

      // Save editing id on form dataset
      document.getElementById('task-modal-form').dataset.editingId = taskId;

      ui.openModal('task-modal');
    }
  } catch (err) {
    ui.showToast(err.message, 'error');
  }
}

function setupTaskModal() {
  const form = document.getElementById('task-modal-form');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const editingId = form.dataset.editingId;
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

    const payload = { title, subject, category, dueDate, priority, status, description };

    try {
      if (editingId) {
        await api.put(`/tasks/${editingId}`, payload);
        ui.showToast('Task updated! ✨', 'success');
      } else {
        await api.post('/tasks', payload);
        ui.showToast('Task added to schedule! 🚀', 'success');
      }

      delete form.dataset.editingId;
      ui.closeModal('task-modal');
      loadCalendarData();
    } catch (err) {
      ui.showToast(err.message, 'error');
    }
  });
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
