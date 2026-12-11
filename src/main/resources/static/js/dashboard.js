/**
 * Smart Student Task Planner - Dashboard Controller Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  if (!auth.requireAuth()) return;
  ui.initCommonLayout();

  loadDashboardData();
  setupQuickTaskModal();
});

let dashboardStats = null;

async function loadDashboardData() {
  try {
    const res = await api.get('/dashboard/stats');
    if (res.success && res.data) {
      dashboardStats = res.data;
      renderDashboard(res.data);
    }
  } catch (err) {
    ui.showToast(err.message, 'error');
  }
}

function renderDashboard(data) {
  // 1. Welcome Greeting & Motivational Message
  const greetingEl = document.getElementById('dash-greeting');
  if (greetingEl) greetingEl.textContent = data.welcomeGreeting || 'Welcome back!';

  const motivationalEl = document.getElementById('dash-motivational');
  if (motivationalEl) motivationalEl.textContent = data.motivationalMessage || '';

  // 2. Metrics Cards
  document.getElementById('stat-total-tasks').textContent = data.totalTasks || 0;
  document.getElementById('stat-pending-tasks').textContent = data.pendingTasks || 0;
  document.getElementById('stat-completed-tasks').textContent = data.completedTasks || 0;
  
  const overdueEl = document.getElementById('stat-overdue-tasks');
  overdueEl.textContent = data.overdueTasks || 0;
  if (data.overdueTasks > 0) {
    overdueEl.closest('.stat-card').classList.add('pulse-alert');
  }

  // 3. Today's Progress Bar
  const todayProgressEl = document.getElementById('dash-today-progress');
  const todayPercentEl = document.getElementById('dash-today-percent');
  if (todayProgressEl && todayPercentEl) {
    const percent = data.todayCompletionPercentage || 0;
    todayProgressEl.style.width = `${percent}%`;
    todayPercentEl.textContent = `${percent}%`;
  }

  // 4. Overall Completion Progress
  const overallProgressEl = document.getElementById('dash-overall-progress');
  const overallPercentEl = document.getElementById('dash-overall-percent');
  if (overallProgressEl && overallPercentEl) {
    const percent = data.completionPercentage || 0;
    overallProgressEl.style.width = `${percent}%`;
    overallPercentEl.textContent = `${percent}%`;
  }

  // 5. Smart Recommendation Card
  renderSmartRecommendation(data.recommendedTask, data.recommendationReason);

  // 6. Upcoming Deadlines Widget
  renderUpcomingDeadlines(data.upcomingDeadlines);

  // 7. Weekly Productivity Chart
  renderWeeklyChart(data.weeklyProductivity);
}

function renderSmartRecommendation(task, reason) {
  const container = document.getElementById('smart-recommendation-container');
  if (!container) return;

  if (!task) {
    container.innerHTML = `
      <div style="text-align: center; width: 100%; padding: 12px;">
        <i class="fas fa-check-double" style="font-size: 2rem; color: #10B981; margin-bottom: 8px;"></i>
        <h4 style="font-family: var(--font-heading); font-size: 1.1rem; color: var(--text-main);">All Caught Up!</h4>
        <p style="font-size: 0.88rem; color: var(--text-muted);">${reason || 'You have no pending assignments right now.'}</p>
      </div>
    `;
    return;
  }

  const badgeClass = task.priority === 'HIGH' ? 'badge-high' : (task.priority === 'MEDIUM' ? 'badge-medium' : 'badge-low');

  container.innerHTML = `
    <div style="flex: 1; min-width: 0;">
      <div class="recommendation-header-pill">
        <i class="fas fa-brain"></i> Recommended Next Focus
      </div>
      <h3 class="recommendation-task-title">${escapeHtml(task.title)}</h3>
      <div class="recommendation-reason">
        <i class="fas fa-lightbulb" style="margin-right: 4px;"></i> ${escapeHtml(reason)}
      </div>
      <div class="recommendation-meta">
        <span class="badge ${badgeClass}">${task.priority} Priority</span>
        <span class="badge badge-${task.status.toLowerCase()}">${task.status.replace('_', ' ')}</span>
        <span><i class="far fa-clock"></i> ${task.urgencyBadge}</span>
        <span><i class="fas fa-book"></i> ${escapeHtml(task.subject)}</span>
      </div>
    </div>
    <div class="recommendation-actions">
      <button class="btn btn-primary btn-sm" onclick="quickCompleteTask(${task.id})">
        <i class="fas fa-check"></i> Mark Complete
      </button>
      <a href="tasks.html?edit=${task.id}" class="btn btn-secondary btn-sm">
        <i class="fas fa-edit"></i> Edit Details
      </a>
    </div>
  `;
}

function renderUpcomingDeadlines(upcomingList) {
  const container = document.getElementById('dash-upcoming-list');
  if (!container) return;

  if (!upcomingList || upcomingList.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding: 24px;">
        <i class="far fa-calendar-check empty-state-icon" style="font-size: 2rem;"></i>
        <p style="font-size: 0.88rem; color: var(--text-muted);">No impending deadlines this week!</p>
      </div>
    `;
    return;
  }

  container.innerHTML = upcomingList.map(task => {
    let urgencyBadgeClass = 'badge-pending';
    if (task.overdue) urgencyBadgeClass = 'badge-overdue';
    else if (task.urgencyBadge?.toLowerCase().includes('today')) urgencyBadgeClass = 'badge-high';

    return `
      <div class="deadline-item">
        <div class="deadline-info">
          <span class="deadline-title" title="${escapeHtml(task.title)}">${escapeHtml(task.title)}</span>
          <div class="deadline-subtext">
            <span><i class="fas fa-book-reader"></i> ${escapeHtml(task.subject)}</span>
            <span>•</span>
            <span>${ui.formatDate(task.dueDate)}</span>
          </div>
        </div>
        <div class="deadline-badge-wrapper">
          <span class="badge ${urgencyBadgeClass}">${task.urgencyBadge}</span>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Renders the Weekly Productivity Chart using Native HTML5 Canvas
 * Displays Completed tasks vs Due tasks over the past 7 days.
 */
function renderWeeklyChart(weeklyData) {
  const canvas = document.getElementById('weeklyChartCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  
  canvas.width = rect.width * dpr;
  canvas.height = 240 * dpr;
  ctx.scale(dpr, dpr);

  const width = rect.width;
  const height = 240;
  const padding = { top: 30, right: 20, bottom: 40, left: 40 };

  ctx.clearRect(0, 0, width, height);

  if (!weeklyData || weeklyData.length === 0) return;

  const maxVal = Math.max(5, ...weeklyData.map(d => Math.max(d.completed || 0, d.due || 0)));

  // Grid lines
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  ctx.fillStyle = '#94A3B8';
  ctx.font = '11px sans-serif';

  const chartHeight = height - padding.top - padding.bottom;
  const chartWidth = width - padding.left - padding.right;
  const numSteps = 4;

  for (let i = 0; i <= numSteps; i++) {
    const y = padding.top + (chartHeight / numSteps) * i;
    const value = Math.round(maxVal - (maxVal / numSteps) * i);
    
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();

    ctx.fillText(value.toString(), 12, y + 4);
  }

  // Draw Bars for each day
  const groupWidth = chartWidth / weeklyData.length;
  const barWidth = Math.min(22, (groupWidth - 14) / 2);

  weeklyData.forEach((dayData, index) => {
    const xGroupCenter = padding.left + index * groupWidth + groupWidth / 2;

    // Day Label (e.g. Mon, Tue)
    ctx.fillStyle = '#64748B';
    ctx.font = '600 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(dayData.day, xGroupCenter, height - 14);

    // Completed Bar (Indigo / Purple gradient)
    const completedHeight = (dayData.completed / maxVal) * chartHeight;
    const completedX = xGroupCenter - barWidth - 2;
    const completedY = height - padding.bottom - completedHeight;

    const gradComp = ctx.createLinearGradient(0, completedY, 0, height - padding.bottom);
    gradComp.addColorStop(0, '#4F46E5');
    gradComp.addColorStop(1, '#818CF8');

    ctx.fillStyle = gradComp;
    roundRect(ctx, completedX, completedY, barWidth, completedHeight, 4);
    ctx.fill();

    // Due Bar (Light Slate / Blue)
    const dueHeight = (dayData.due / maxVal) * chartHeight;
    const dueX = xGroupCenter + 2;
    const dueY = height - padding.bottom - dueHeight;

    const gradDue = ctx.createLinearGradient(0, dueY, 0, height - padding.bottom);
    gradDue.addColorStop(0, '#94A3B8');
    gradDue.addColorStop(1, '#CBD5E1');

    ctx.fillStyle = gradDue;
    roundRect(ctx, dueX, dueY, barWidth, dueHeight, 4);
    ctx.fill();
  });
}

function roundRect(ctx, x, y, width, height, radius) {
  if (height <= 0) return;
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height);
  ctx.lineTo(x, y + height);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

async function quickCompleteTask(taskId) {
  try {
    const res = await api.patch(`/tasks/${taskId}/status`, { status: 'COMPLETED' });
    if (res.success) {
      ui.showToast('Task marked as completed! 🎉 Great job!', 'success');
      loadDashboardData();
    }
  } catch (err) {
    ui.showToast(err.message, 'error');
  }
}

// Quick Task Modal Setup
function setupQuickTaskModal() {
  const form = document.getElementById('quick-task-form');
  if (!form) return;

  // Set default due date to tomorrow at 5:00 PM
  const dueDateInput = document.getElementById('task-due-date');
  if (dueDateInput && !dueDateInput.value) {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(17, 0, 0, 0);
    dueDateInput.value = ui.toDateTimeInputValue(tomorrow);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('task-title').value.trim();
    const subject = document.getElementById('task-subject').value.trim();
    const category = document.getElementById('task-category').value;
    const dueDate = document.getElementById('task-due-date').value;
    const priority = document.getElementById('task-priority').value;
    const description = document.getElementById('task-desc').value.trim();

    if (!title || !subject || !dueDate) {
      ui.showToast('Please fill in all required fields', 'error');
      return;
    }

    try {
      const res = await api.post('/tasks', {
        title,
        subject,
        category,
        dueDate,
        priority,
        status: 'PENDING',
        description
      });

      if (res.success) {
        ui.showToast('Task created successfully! 🚀', 'success');
        ui.closeModal('task-modal');
        form.reset();
        loadDashboardData();
      }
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
