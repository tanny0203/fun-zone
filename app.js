(() => {
  'use strict';

  const STORAGE_KEY = 'placement_master_2027_v1';
  const THEME_KEY = 'flowtrack_theme_v1';
  const SEEDED_KEY = 'placement_master_2027_seeded_v1';
  const RING_CIRCUMFERENCE = 2 * Math.PI * 50; // r=50 -> 314.159

  const state = {
    tasks: [],
    track: 'all',
    filter: 'all',
    categoryFilter: 'all',
    sort: 'smart',
    search: '',
    lastDeleted: null,
    toastTimer: null,
    openStepInputId: null,
    expandedTaskIds: new Set(['rec_mock_interviews', 'rec_coding_practice'])
  };

  // DOM References
  const el = {
    todayDateLabel: document.getElementById('todayDateLabel'),
    btnThemeToggle: document.getElementById('btnThemeToggle'),
    iconSun: document.getElementById('iconSun'),
    iconMoon: document.getElementById('iconMoon'),
    btnResetChecklist: document.getElementById('btnResetChecklist'),
    btnExport: document.getElementById('btnExport'),
    inputImport: document.getElementById('inputImport'),

    // Track Switcher
    trackPills: Array.from(document.querySelectorAll('.track-switcher .track-pill')),
    trackCountAll: document.getElementById('trackCountAll'),
    trackCountPlacement: document.getElementById('trackCountPlacement'),
    trackCountGate: document.getElementById('trackCountGate'),
    trackCountHabits: document.getElementById('trackCountHabits'),

    // Dashboard
    overallRing: document.getElementById('overallRing'),
    overallPercent: document.getElementById('overallPercent'),
    momentumText: document.getElementById('momentumText'),
    overviewHeadline: document.getElementById('overviewHeadline'),
    overviewSub: document.getElementById('overviewSub'),
    statTotal: document.getElementById('statTotal'),
    statWip: document.getElementById('statWip'),
    statTodo: document.getElementById('statTodo'),
    statDone: document.getElementById('statDone'),
    wipCountBadge: document.getElementById('wipCountBadge'),
    wipSpotlightList: document.getElementById('wipSpotlightList'),
    topicProgressSummary: document.getElementById('topicProgressSummary'),
    dueAlertBadge: document.getElementById('dueAlertBadge'),
    categoryBars: document.getElementById('categoryBars'),

    // Composer
    taskForm: document.getElementById('taskForm'),
    taskTitle: document.getElementById('taskTitle'),
    taskCategory: document.getElementById('taskCategory'),
    taskPriority: document.getElementById('taskPriority'),
    taskDue: document.getElementById('taskDue'),
    taskSteps: document.getElementById('taskSteps'),

    // Toolbar & List
    tabs: Array.from(document.querySelectorAll('.filter-tabs .tab')),
    tabCountAll: document.getElementById('tabCountAll'),
    tabCountWip: document.getElementById('tabCountWip'),
    tabCountTodo: document.getElementById('tabCountTodo'),
    tabCountDone: document.getElementById('tabCountDone'),
    searchInput: document.getElementById('searchInput'),
    categoryFilter: document.getElementById('categoryFilter'),
    sortSelect: document.getElementById('sortSelect'),
    btnClearCompleted: document.getElementById('btnClearCompleted'),
    taskList: document.getElementById('taskList'),

    // Modal
    editModal: document.getElementById('editModal'),
    editForm: document.getElementById('editForm'),
    editTaskId: document.getElementById('editTaskId'),
    editTitle: document.getElementById('editTitle'),
    editCategory: document.getElementById('editCategory'),
    editPriority: document.getElementById('editPriority'),
    editDue: document.getElementById('editDue'),
    editNotes: document.getElementById('editNotes'),
    btnCloseModal: document.getElementById('btnCloseModal'),
    btnCancelModal: document.getElementById('btnCancelModal'),

    // Toast
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toastMessage'),
    toastUndo: document.getElementById('toastUndo')
  };

  function uid() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'id_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function todayIso() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function formatDateHeader() {
    const now = new Date();
    const formatted = now.toLocaleDateString(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric'
    });
    el.todayDateLabel.textContent = `${formatted} · Placement, GATE DA 2027 & Weekly Targets`;
  }

  function inferTrackFromCategory(category, explicitTrack) {
    if (explicitTrack && ['placement', 'gate', 'habits'].includes(explicitTrack)) {
      return explicitTrack;
    }
    if (category === 'GATE DA 2027') return 'gate';
    if (category === 'Routine Targets') return 'habits';
    return 'placement';
  }

  function getMasterChecklistCopy() {
    const source = Array.isArray(window.MASTER_CHECKLIST_DATA) ? window.MASTER_CHECKLIST_DATA : [];
    return source.map((t, idx) => normalizeTask({
      ...t,
      subtasks: Array.isArray(t.subtasks) ? t.subtasks.map((s) => ({ ...s })) : [],
      orderIndex: idx
    }));
  }

  function normalizeTask(raw) {
    const subtasks = Array.isArray(raw.subtasks)
      ? raw.subtasks
          .filter((s) => s && typeof s.text === 'string' && s.text.trim())
          .map((s) => ({
            id: s.id || uid(),
            text: s.text.trim(),
            done: Boolean(s.done)
          }))
      : [];

    let status = ['todo', 'in_progress', 'done'].includes(raw.status) ? raw.status : 'todo';
    let progress = Number.isFinite(Number(raw.progress))
      ? Math.max(0, Math.min(100, Math.round(Number(raw.progress))))
      : 0;

    if (subtasks.length > 0) {
      const doneCount = subtasks.filter((s) => s.done).length;
      progress = Math.round((doneCount / subtasks.length) * 100);
      if (doneCount === subtasks.length) {
        status = 'done';
      } else if (doneCount > 0) {
        status = 'in_progress';
      } else if (status === 'done') {
        status = 'todo';
      }
    } else {
      if (status === 'done') {
        progress = 100;
      } else if (status === 'todo' && progress > 0 && progress < 100) {
        status = 'in_progress';
      } else if (progress === 100) {
        status = 'done';
      }
    }

    const category = String(raw.category || 'Core CS & Coding');
    return {
      id: raw.id || uid(),
      track: inferTrackFromCategory(category, raw.track),
      title: String(raw.title || 'Untitled activity').trim().slice(0, 140),
      category,
      priority: ['low', 'medium', 'high'].includes(raw.priority) ? raw.priority : 'medium',
      dueDate: typeof raw.dueDate === 'string' ? raw.dueDate : '',
      notes: typeof raw.notes === 'string' ? raw.notes : '',
      status,
      progress,
      subtasks,
      orderIndex: Number.isFinite(Number(raw.orderIndex)) ? Number(raw.orderIndex) : 999,
      createdAt: Number(raw.createdAt) || Date.now(),
      updatedAt: Number(raw.updatedAt) || Date.now()
    };
  }

  /**
   * Automatically reconciles a task's status & progress whenever subtasks or progress change.
   */
  function syncTaskProgress(task) {
    if (task.subtasks.length > 0) {
      const doneCount = task.subtasks.filter((s) => s.done).length;
      task.progress = Math.round((doneCount / task.subtasks.length) * 100);
      if (doneCount === task.subtasks.length) {
        task.status = 'done';
      } else if (doneCount > 0) {
        task.status = 'in_progress';
      } else if (task.status === 'done' || task.status === 'in_progress') {
        task.status = 'todo';
      }
    } else {
      if (task.progress >= 100) {
        task.progress = 100;
        task.status = 'done';
      } else if (task.progress > 0) {
        task.status = 'in_progress';
      } else if (task.status === 'done') {
        task.status = 'todo';
      }
    }
    task.updatedAt = Date.now();
  }

  function isWorkInProgress(task) {
    return task.status === 'in_progress' || (task.status !== 'done' && task.progress > 0);
  }

  function getTrackTasks() {
    if (state.track === 'all') return state.tasks;
    return state.tasks.filter((t) => t.track === state.track);
  }

  function loadState() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          state.tasks = parsed.map(normalizeTask);
          return;
        }
      }
      if (!localStorage.getItem(SEEDED_KEY)) {
        state.tasks = getMasterChecklistCopy();
        localStorage.setItem(SEEDED_KEY, '1');
        saveState();
      }
    } catch {
      state.tasks = getMasterChecklistCopy();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const isDark = theme === 'dark';
    el.iconSun.classList.toggle('hidden', isDark);
    el.iconMoon.classList.toggle('hidden', !isDark);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }

  function initTheme() {
    let saved = 'light';
    try {
      saved = localStorage.getItem(THEME_KEY) ||
        (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    } catch {
      saved = 'light';
    }
    applyTheme(saved);
  }

  function showToast(message, undoHandler = null) {
    clearTimeout(state.toastTimer);
    el.toastMessage.textContent = message;
    if (undoHandler) {
      el.toastUndo.classList.remove('hidden');
      el.toastUndo.onclick = () => {
        undoHandler();
        el.toast.classList.add('hidden');
      };
    } else {
      el.toastUndo.classList.add('hidden');
      el.toastUndo.onclick = null;
    }
    el.toast.classList.remove('hidden');
    state.toastTimer = setTimeout(() => {
      el.toast.classList.add('hidden');
    }, 4500);
  }

  // Rendering
  function render() {
    renderTrackCounts();
    renderDashboard();
    renderTabCounts();
    renderTaskList();
  }

  function renderTrackCounts() {
    el.trackCountAll.textContent = String(state.tasks.length);
    el.trackCountPlacement.textContent = String(state.tasks.filter((t) => t.track === 'placement').length);
    el.trackCountGate.textContent = String(state.tasks.filter((t) => t.track === 'gate').length);
    el.trackCountHabits.textContent = String(state.tasks.filter((t) => t.track === 'habits').length);
  }

  function renderDashboard() {
    const tasks = getTrackTasks();
    const total = tasks.length;
    const wipTasks = tasks.filter(isWorkInProgress);
    const doneTasks = tasks.filter((t) => t.status === 'done');
    const todoTasks = tasks.filter((t) => t.status === 'todo' && !isWorkInProgress(t));

    // Topic-level counts give accurate granular progress across large modules
    let totalTopics = 0;
    let doneTopics = 0;
    for (const t of tasks) {
      if (t.subtasks.length > 0) {
        totalTopics += t.subtasks.length;
        doneTopics += t.subtasks.filter((s) => s.done).length;
      } else {
        totalTopics += 1;
        if (t.status === 'done') doneTopics += 1;
      }
    }

    const overallPct = total === 0
      ? 0
      : Math.round(tasks.reduce((sum, t) => sum + t.progress, 0) / total);

    // Update SVG Ring
    const offset = RING_CIRCUMFERENCE * (1 - overallPct / 100);
    el.overallRing.style.strokeDashoffset = String(offset);
    el.overallRing.style.stroke = overallPct === 100 && total > 0 ? 'var(--done)' : 'var(--primary)';
    el.overallPercent.textContent = `${overallPct}%`;

    // Counts
    el.statTotal.textContent = String(total);
    el.statWip.textContent = String(wipTasks.length);
    el.statTodo.textContent = String(todoTasks.length);
    el.statDone.textContent = String(doneTasks.length);
    el.wipCountBadge.textContent = `${wipTasks.length} active`;
    el.topicProgressSummary.textContent = `${doneTopics} / ${totalTopics} topics completed`;

    // Smart Momentum Headline
    const trackLabel = state.track === 'gate'
      ? 'GATE DA 2027'
      : state.track === 'habits'
        ? 'Routine Targets'
        : state.track === 'placement'
          ? 'Placement 2027'
          : '2027 Prep';

    if (total === 0) {
      el.momentumText.textContent = 'Ready to start';
      el.overviewHeadline.textContent = `No modules in ${trackLabel}`;
      el.overviewSub.textContent = 'Add an activity below or reset to load the Master Placement Checklist.';
    } else if (doneTasks.length === total) {
      el.momentumText.textContent = 'All caught up!';
      el.overviewHeadline.textContent = `All ${total} ${trackLabel} modules completed`;
      el.overviewSub.textContent = `${doneTopics} topics mastered — outstanding consistency!`;
    } else if (wipTasks.length > 0) {
      const topWip = [...wipTasks].sort((a, b) => b.progress - a.progress)[0];
      el.momentumText.textContent = `${wipTasks.length} in progress`;
      el.overviewHeadline.textContent = `Active: "${topWip.title}"`;
      el.overviewSub.textContent = `${topWip.progress}% module progress · ${doneTopics} of ${totalTopics} total topics checked off.`;
    } else {
      el.momentumText.textContent = `${todoTasks.length} pending`;
      el.overviewHeadline.textContent = `${trackLabel}: ${totalTopics} topics ready to tackle`;
      el.overviewSub.textContent = 'Expand any module and check off your first topic (☐ → ☑) to start tracking Work in Progress.';
    }

    // Due / Overdue Alert
    const today = todayIso();
    const overdueCount = tasks.filter((t) => t.status !== 'done' && t.dueDate && t.dueDate < today).length;
    const dueTodayCount = tasks.filter((t) => t.status !== 'done' && t.dueDate === today).length;
    el.dueAlertBadge.classList.remove('badge-urgent');
    if (overdueCount > 0) {
      el.dueAlertBadge.textContent = `${overdueCount} overdue`;
      el.dueAlertBadge.classList.add('badge-urgent');
    } else if (dueTodayCount > 0) {
      el.dueAlertBadge.textContent = `${dueTodayCount} due today`;
      el.dueAlertBadge.classList.add('badge-urgent');
    } else {
      el.dueAlertBadge.textContent = `${doneTopics} ☑ done`;
    }

    // WIP Spotlight List
    if (wipTasks.length === 0) {
      el.wipSpotlightList.innerHTML = `
        <div class="dash-empty">
          No modules currently in progress.<br/>
          Expand a module below and check off a topic (☑) to surface it here automatically.
        </div>
      `;
    } else {
      const priorityRank = { high: 3, medium: 2, low: 1 };
      const sortedWip = [...wipTasks].sort((a, b) => {
        if (b.progress !== a.progress) return b.progress - a.progress;
        return priorityRank[b.priority] - priorityRank[a.priority];
      });

      el.wipSpotlightList.innerHTML = sortedWip
        .map((task) => {
          const stepInfo = task.subtasks.length > 0
            ? ` · ${task.subtasks.filter((s) => s.done).length}/${task.subtasks.length}`
            : '';
          return `
            <div class="wip-item" data-jump-id="${escapeHtml(task.id)}" role="button" tabindex="0" title="Click to open module">
              <div class="wip-item-top">
                <span class="wip-item-title">${escapeHtml(task.title)}</span>
                <span class="wip-item-pct">${task.progress}%${stepInfo}</span>
              </div>
              <div class="mini-bar">
                <div class="mini-bar-fill" style="width: ${task.progress}%"></div>
              </div>
            </div>
          `;
        })
        .join('');
    }

    // Category Breakdown
    if (total === 0) {
      el.categoryBars.innerHTML = `
        <div class="dash-empty">Area progress appears automatically once activities are added.</div>
      `;
    } else {
      const byCategory = new Map();
      for (const task of tasks) {
        if (!byCategory.has(task.category)) {
          byCategory.set(task.category, { total: 0, done: 0, wip: 0, sumPct: 0 });
        }
        const entry = byCategory.get(task.category);
        entry.total += 1;
        entry.sumPct += task.progress;
        if (task.status === 'done') entry.done += 1;
        else if (isWorkInProgress(task)) entry.wip += 1;
      }

      const rows = Array.from(byCategory.entries())
        .sort((a, b) => b[1].sumPct / b[1].total - a[1].sumPct / a[1].total || b[1].total - a[1].total)
        .map(([category, info]) => {
          const donePct = (info.done / info.total) * 100;
          const wipPct = (info.wip / info.total) * 100;
          const avgPct = Math.round(info.sumPct / info.total);
          return `
            <div class="cat-row">
              <div class="cat-row-head">
                <span>${escapeHtml(category)}</span>
                <span class="cat-row-meta">${info.done}/${info.total} modules · ${avgPct}%</span>
              </div>
              <div class="cat-track" title="${info.done} completed, ${info.wip} in progress">
                <div class="cat-seg-done" style="width: ${donePct}%"></div>
                <div class="cat-seg-wip" style="width: ${wipPct}%"></div>
              </div>
            </div>
          `;
        })
        .join('');

      el.categoryBars.innerHTML = rows;
    }
  }

  function renderTabCounts() {
    const trackTasks = getTrackTasks();
    const all = trackTasks.length;
    const wip = trackTasks.filter(isWorkInProgress).length;
    const done = trackTasks.filter((t) => t.status === 'done').length;
    const todo = trackTasks.filter((t) => t.status === 'todo' && !isWorkInProgress(t)).length;

    el.tabCountAll.textContent = String(all);
    el.tabCountWip.textContent = String(wip);
    el.tabCountTodo.textContent = String(todo);
    el.tabCountDone.textContent = String(done);
  }

  function getFilteredAndSortedTasks() {
    const query = state.search.trim().toLowerCase();
    const base = getTrackTasks();

    const filtered = base.filter((task) => {
      if (state.filter === 'in_progress' && !isWorkInProgress(task)) return false;
      if (state.filter === 'todo' && (task.status !== 'todo' || isWorkInProgress(task))) return false;
      if (state.filter === 'done' && task.status !== 'done') return false;
      if (state.categoryFilter !== 'all' && task.category !== state.categoryFilter) return false;

      if (query) {
        const hay = `${task.title} ${task.notes} ${task.category} ${task.subtasks.map((s) => s.text).join(' ')}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    const statusRank = (task) => {
      if (isWorkInProgress(task)) return 0;
      if (task.status === 'todo') return 1;
      return 2;
    };
    const priorityRank = { high: 0, medium: 1, low: 2 };

    return filtered.sort((a, b) => {
      if (state.sort === 'smart') {
        const sr = statusRank(a) - statusRank(b);
        if (sr !== 0) return sr;
        const pr = priorityRank[a.priority] - priorityRank[b.priority];
        if (pr !== 0) return pr;
        return a.orderIndex - b.orderIndex;
      }
      if (state.sort === 'checklist') {
        return a.orderIndex - b.orderIndex;
      }
      if (state.sort === 'due') {
        if (!a.dueDate && !b.dueDate) return a.orderIndex - b.orderIndex;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }
      if (state.sort === 'progress') {
        return b.progress - a.progress || a.orderIndex - b.orderIndex;
      }
      return 0;
    });
  }

  function formatDueBadge(dueDate, isDone) {
    if (!dueDate) return '';
    const today = todayIso();
    let label = dueDate;
    let extraClass = '';

    if (dueDate === today) {
      label = 'Due Today';
      if (!isDone) extraClass = 'pill-due-overdue';
    } else if (dueDate < today) {
      label = `Overdue (${dueDate})`;
      if (!isDone) extraClass = 'pill-due-overdue';
    } else {
      const parsed = new Date(dueDate + 'T00:00:00');
      label = 'Due ' + parsed.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
    }
    return `<span class="pill ${extraClass}">${escapeHtml(label)}</span>`;
  }

  function statusLabel(status) {
    if (status === 'in_progress') return 'In Progress';
    if (status === 'done') return 'Completed';
    return 'Pending';
  }

  function renderTaskList() {
    const items = getFilteredAndSortedTasks();
    const queryActive = state.search.trim().length > 0;

    if (items.length === 0) {
      const hasAny = state.tasks.length > 0;
      el.taskList.innerHTML = `
        <div class="empty-state">
          <h3>${hasAny ? 'No matching modules or topics' : 'Your list is empty'}</h3>
          <p>${
            hasAny
              ? 'Try clearing your search or switching track/status filters.'
              : 'Add a custom activity above or restore your Master Placement Checklist.'
          }</p>
          ${
            hasAny
              ? '<button type="button" class="btn btn-ghost" id="btnResetFilters">Reset Filters</button>'
              : '<button type="button" class="btn btn-primary" id="btnEmptyLoadMaster">Load Master Checklist</button>'
          }
        </div>
      `;
      return;
    }

    el.taskList.innerHTML = items
      .map((task) => {
        const hasSteps = task.subtasks.length > 0;
        const doneSteps = task.subtasks.filter((s) => s.done).length;
        const effectiveStatus = isWorkInProgress(task) ? 'in_progress' : task.status;
        const isExpanded =
          state.expandedTaskIds.has(task.id) ||
          state.openStepInputId === task.id ||
          (queryActive && hasSteps) ||
          (hasSteps && task.subtasks.length <= 4);

        const stepsToggleHtml = hasSteps
          ? `
            <div class="steps-toggle-bar">
              <button type="button" class="steps-toggle-btn" data-action="toggle-expand" data-task-id="${escapeHtml(task.id)}">
                <span>${isExpanded ? 'Hide' : 'Show'} ${task.subtasks.length} topics (${doneSteps} ☑ / ${task.subtasks.length - doneSteps} ☐)</span>
                <span>${isExpanded ? '▴' : '▾'}</span>
              </button>
              ${
                task.track === 'habits'
                  ? `<button type="button" class="btn btn-ghost btn-xs" data-action="reset-steps" data-task-id="${escapeHtml(task.id)}" title="Uncheck all steps for a fresh week">Reset Week</button>`
                  : ''
              }
            </div>
          `
          : '';

        const subtasksHtml = (hasSteps && isExpanded) || state.openStepInputId === task.id
          ? `
            <div class="subtasks-box">
              ${
                hasSteps
                  ? `<div class="subtask-list">
                      ${task.subtasks
                        .map(
                          (step) => `
                            <div class="subtask-item ${step.done ? 'completed' : ''}">
                              <label class="subtask-label">
                                <input type="checkbox" data-action="toggle-step" data-task-id="${escapeHtml(task.id)}" data-step-id="${escapeHtml(step.id)}" ${step.done ? 'checked' : ''} />
                                <span>${escapeHtml(step.text)}</span>
                              </label>
                              <button type="button" class="subtask-remove" data-action="delete-step" data-task-id="${escapeHtml(task.id)}" data-step-id="${escapeHtml(step.id)}" title="Remove topic" aria-label="Remove topic">&times;</button>
                            </div>
                          `
                        )
                        .join('')}
                    </div>`
                  : ''
              }
              <form class="add-step-row" data-action="add-step-form" data-task-id="${escapeHtml(task.id)}">
                <input type="text" placeholder="Add a topic or step..." maxlength="100" required />
                <button type="submit" class="btn btn-ghost btn-xs">Add Topic</button>
              </form>
            </div>
          `
          : '';

        const progressControl = hasSteps
          ? `
            <div class="task-progress-row">
              <span class="progress-label">Topics (${doneSteps}/${task.subtasks.length})</span>
              <div class="progress-bar-static">
                <div style="width: ${task.progress}%"></div>
              </div>
              <span class="progress-pct">${task.progress}%</span>
            </div>
          `
          : `
            <div class="task-progress-row">
              <label class="progress-label" for="slider-${escapeHtml(task.id)}">Progress</label>
              <input
                id="slider-${escapeHtml(task.id)}"
                class="progress-slider"
                type="range"
                min="0"
                max="100"
                step="5"
                value="${task.progress}"
                data-action="slide-progress"
                data-task-id="${escapeHtml(task.id)}"
                aria-label="Task progress percentage"
              />
              <span class="progress-pct">${task.progress}%</span>
            </div>
          `;

        const trackBadge = task.track === 'gate'
          ? '<span class="pill pill-track-gate">GATE DA 2027</span>'
          : '';

        return `
          <article class="task-card" id="task-${escapeHtml(task.id)}" data-id="${escapeHtml(task.id)}" data-status="${effectiveStatus}">
            <div class="task-top">
              <div class="task-left">
                <button
                  type="button"
                  class="check-btn"
                  data-action="toggle-complete"
                  data-task-id="${escapeHtml(task.id)}"
                  aria-label="${task.status === 'done' ? 'Mark as pending' : 'Mark module complete'}"
                  title="${task.status === 'done' ? 'Reopen module' : 'Mark all topics complete'}"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="20 6 9 17 4 12"></polyline>
                  </svg>
                </button>
                <div class="task-title-wrap">
                  <h3 class="task-title">${escapeHtml(task.title)}</h3>
                  ${task.notes ? `<p class="task-notes">${escapeHtml(task.notes)}</p>` : ''}
                  <div class="task-meta">
                    <span class="pill pill-status-${effectiveStatus}">${statusLabel(effectiveStatus)}</span>
                    ${trackBadge}
                    <span class="pill">${escapeHtml(task.category)}</span>
                    <span class="pill pill-priority-${task.priority}">${task.priority.charAt(0).toUpperCase() + task.priority.slice(1)} Priority</span>
                    ${formatDueBadge(task.dueDate, task.status === 'done')}
                  </div>
                </div>
              </div>

              <div class="task-actions">
                <select class="status-select" data-action="change-status" data-task-id="${escapeHtml(task.id)}" aria-label="Module status">
                  <option value="todo" ${effectiveStatus === 'todo' ? 'selected' : ''}>Pending</option>
                  <option value="in_progress" ${effectiveStatus === 'in_progress' ? 'selected' : ''}>In Progress</option>
                  <option value="done" ${effectiveStatus === 'done' ? 'selected' : ''}>Completed</option>
                </select>
                <button type="button" class="icon-action" data-action="toggle-step-input" data-task-id="${escapeHtml(task.id)}" title="Add checklist topic" aria-label="Add checklist topic">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <line x1="8" y1="6" x2="21" y2="6"></line>
                    <line x1="8" y1="12" x2="21" y2="12"></line>
                    <line x1="8" y1="18" x2="21" y2="18"></line>
                    <line x1="3" y1="6" x2="3.01" y2="6"></line>
                    <line x1="3" y1="12" x2="3.01" y2="12"></line>
                    <line x1="3" y1="18" x2="3.01" y2="18"></line>
                  </svg>
                </button>
                <button type="button" class="icon-action" data-action="edit-task" data-task-id="${escapeHtml(task.id)}" title="Edit activity" aria-label="Edit activity">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button type="button" class="icon-action delete" data-action="delete-task" data-task-id="${escapeHtml(task.id)}" title="Delete activity" aria-label="Delete activity">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path>
                    <path d="M10 11v6"></path>
                    <path d="M14 11v6"></path>
                    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
                  </svg>
                </button>
              </div>
            </div>

            ${progressControl}
            ${stepsToggleHtml}
            ${subtasksHtml}
          </article>
        `;
      })
      .join('');
  }

  // Task Mutations
  function addTask(e) {
    e.preventDefault();
    const title = el.taskTitle.value.trim();
    if (!title) return;

    const rawSteps = el.taskSteps.value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const subtasks = rawSteps.map((text) => ({
      id: uid(),
      text,
      done: false
    }));

    const category = el.taskCategory.value;
    const task = normalizeTask({
      id: uid(),
      track: inferTrackFromCategory(category),
      title,
      category,
      priority: el.taskPriority.value,
      dueDate: el.taskDue.value,
      notes: '',
      status: 'todo',
      progress: 0,
      subtasks,
      orderIndex: -1,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });

    state.tasks.unshift(task);
    if (subtasks.length > 0) {
      state.expandedTaskIds.add(task.id);
    }
    saveState();
    render();

    el.taskTitle.value = '';
    el.taskSteps.value = '';
    el.taskDue.value = '';
    el.taskTitle.focus();
    showToast(`Added "${task.title}"`);
  }

  function findTask(taskId) {
    return state.tasks.find((t) => t.id === taskId);
  }

  function setTaskStatus(taskId, newStatus) {
    const task = findTask(taskId);
    if (!task) return;

    task.status = newStatus;
    if (task.subtasks.length > 0) {
      if (newStatus === 'done') {
        task.subtasks.forEach((s) => { s.done = true; });
      } else if (newStatus === 'todo') {
        task.subtasks.forEach((s) => { s.done = false; });
      } else if (newStatus === 'in_progress' && task.subtasks.every((s) => s.done)) {
        task.subtasks[task.subtasks.length - 1].done = false;
      }
      syncTaskProgress(task);
    } else {
      if (newStatus === 'done') {
        task.progress = 100;
      } else if (newStatus === 'todo') {
        task.progress = 0;
      } else if (newStatus === 'in_progress' && (task.progress === 0 || task.progress === 100)) {
        task.progress = 25;
      }
      task.updatedAt = Date.now();
    }

    saveState();
    render();
  }

  function toggleComplete(taskId) {
    const task = findTask(taskId);
    if (!task) return;
    if (task.status === 'done') {
      setTaskStatus(taskId, 'todo');
      showToast(`Reopened "${task.title}"`);
    } else {
      setTaskStatus(taskId, 'done');
      showToast(`Completed "${task.title}"`);
    }
  }

  function deleteTask(taskId) {
    const idx = state.tasks.findIndex((t) => t.id === taskId);
    if (idx === -1) return;
    const [removed] = state.tasks.splice(idx, 1);
    state.lastDeleted = { task: removed, index: idx };
    saveState();
    render();

    showToast(`Deleted "${removed.title}"`, () => {
      if (!state.lastDeleted) return;
      state.tasks.splice(state.lastDeleted.index, 0, state.lastDeleted.task);
      state.lastDeleted = null;
      saveState();
      render();
    });
  }

  function openEditModal(taskId) {
    const task = findTask(taskId);
    if (!task) return;
    el.editTaskId.value = task.id;
    el.editTitle.value = task.title;
    el.editCategory.value = task.category;
    el.editPriority.value = task.priority;
    el.editDue.value = task.dueDate;
    el.editNotes.value = task.notes;
    el.editModal.classList.remove('hidden');
    el.editTitle.focus();
  }

  function closeEditModal() {
    el.editModal.classList.add('hidden');
  }

  function saveEditModal(e) {
    e.preventDefault();
    const task = findTask(el.editTaskId.value);
    if (!task) return;

    const title = el.editTitle.value.trim();
    if (!title) return;

    task.title = title;
    task.category = el.editCategory.value;
    task.track = inferTrackFromCategory(task.category);
    task.priority = el.editPriority.value;
    task.dueDate = el.editDue.value;
    task.notes = el.editNotes.value.trim();
    task.updatedAt = Date.now();

    saveState();
    closeEditModal();
    render();
    showToast('Activity updated');
  }

  function jumpToTask(taskId) {
    const task = findTask(taskId);
    if (!task) return;
    if (state.filter === 'done' || state.filter === 'todo') {
      state.filter = 'all';
      el.tabs.forEach((tab) => {
        const active = tab.dataset.filter === 'all';
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-selected', String(active));
      });
    }
    state.categoryFilter = 'all';
    el.categoryFilter.value = 'all';
    state.expandedTaskIds.add(taskId);
    renderTaskList();

    const card = document.getElementById(`task-${taskId}`);
    if (card) {
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      card.classList.add('highlight-flash');
      setTimeout(() => card.classList.remove('highlight-flash'), 1200);
    }
  }

  // Event Listeners
  function bindEvents() {
    el.btnThemeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    el.trackPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        state.track = pill.dataset.track;
        el.trackPills.forEach((p) => p.classList.toggle('active', p === pill));
        render();
      });
    });

    el.taskForm.addEventListener('submit', addTask);

    el.tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        state.filter = tab.dataset.filter;
        el.tabs.forEach((t) => {
          const isActive = t === tab;
          t.classList.toggle('active', isActive);
          t.setAttribute('aria-selected', String(isActive));
        });
        renderTaskList();
      });
    });

    el.searchInput.addEventListener('input', (e) => {
      state.search = e.target.value;
      renderTaskList();
    });

    el.categoryFilter.addEventListener('change', (e) => {
      state.categoryFilter = e.target.value;
      renderTaskList();
    });

    el.sortSelect.addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderTaskList();
    });

    el.btnClearCompleted.addEventListener('click', () => {
      const completed = state.tasks.filter((t) => t.status === 'done');
      if (completed.length === 0) {
        showToast('No completed modules to clear');
        return;
      }
      const backup = [...state.tasks];
      state.tasks = state.tasks.filter((t) => t.status !== 'done');
      saveState();
      render();
      showToast(`Cleared ${completed.length} completed ${completed.length === 1 ? 'module' : 'modules'}`, () => {
        state.tasks = backup;
        saveState();
        render();
      });
    });

    el.btnResetChecklist.addEventListener('click', () => {
      const backup = state.tasks.map((t) => ({ ...t, subtasks: t.subtasks.map((s) => ({ ...s })) }));
      state.tasks = getMasterChecklistCopy();
      saveState();
      render();
      showToast('Restored Master Placement Checklist 2027', () => {
        state.tasks = backup;
        saveState();
        render();
      });
    });

    el.btnExport.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(state.tasks, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `placement-prep-2027-${todayIso()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast('Exported checklist progress to JSON');
    });

    el.inputImport.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (!Array.isArray(parsed)) throw new Error('Invalid format');
          state.tasks = parsed.map(normalizeTask);
          saveState();
          render();
          showToast(`Imported ${state.tasks.length} modules`);
        } catch {
          showToast('Could not import file — invalid JSON format');
        }
        el.inputImport.value = '';
      };
      reader.readAsText(file);
    });

    // WIP Spotlight delegation
    el.wipSpotlightList.addEventListener('click', (e) => {
      const item = e.target.closest('[data-jump-id]');
      if (item) jumpToTask(item.dataset.jumpId);
    });
    el.wipSpotlightList.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const item = e.target.closest('[data-jump-id]');
        if (item) {
          e.preventDefault();
          jumpToTask(item.dataset.jumpId);
        }
      }
    });

    // Task List delegation
    el.taskList.addEventListener('click', (e) => {
      if (e.target.id === 'btnResetFilters') {
        state.track = 'all';
        state.filter = 'all';
        state.categoryFilter = 'all';
        state.search = '';
        el.searchInput.value = '';
        el.categoryFilter.value = 'all';
        el.trackPills.forEach((p) => p.classList.toggle('active', p.dataset.track === 'all'));
        el.tabs.forEach((t) => {
          const active = t.dataset.filter === 'all';
          t.classList.toggle('active', active);
          t.setAttribute('aria-selected', String(active));
        });
        render();
        return;
      }
      if (e.target.id === 'btnEmptyLoadMaster') {
        state.tasks = getMasterChecklistCopy();
        saveState();
        render();
        return;
      }

      const target = e.target.closest('[data-action]');
      if (!target) return;

      const action = target.dataset.action;
      const taskId = target.dataset.taskId;

      if (action === 'toggle-complete') {
        toggleComplete(taskId);
      } else if (action === 'edit-task') {
        openEditModal(taskId);
      } else if (action === 'delete-task') {
        deleteTask(taskId);
      } else if (action === 'toggle-expand') {
        if (state.expandedTaskIds.has(taskId)) {
          state.expandedTaskIds.delete(taskId);
        } else {
          state.expandedTaskIds.add(taskId);
        }
        renderTaskList();
      } else if (action === 'reset-steps') {
        const task = findTask(taskId);
        if (!task) return;
        task.subtasks.forEach((s) => { s.done = false; });
        syncTaskProgress(task);
        saveState();
        render();
        showToast(`Reset weekly steps for "${task.title}"`);
      } else if (action === 'toggle-step-input') {
        state.openStepInputId = state.openStepInputId === taskId ? null : taskId;
        if (state.openStepInputId) state.expandedTaskIds.add(taskId);
        renderTaskList();
      } else if (action === 'delete-step') {
        const task = findTask(taskId);
        if (!task) return;
        task.subtasks = task.subtasks.filter((s) => s.id !== target.dataset.stepId);
        syncTaskProgress(task);
        saveState();
        render();
      }
    });

    el.taskList.addEventListener('change', (e) => {
      const target = e.target;
      const action = target.dataset.action;
      const taskId = target.dataset.taskId;
      if (!action || !taskId) return;

      if (action === 'change-status') {
        setTaskStatus(taskId, target.value);
      } else if (action === 'toggle-step') {
        const task = findTask(taskId);
        if (!task) return;
        const step = task.subtasks.find((s) => s.id === target.dataset.stepId);
        if (!step) return;
        step.done = target.checked;
        state.expandedTaskIds.add(taskId);
        syncTaskProgress(task);
        saveState();
        render();
      } else if (action === 'slide-progress') {
        const task = findTask(taskId);
        if (!task) return;
        task.progress = Number(target.value);
        syncTaskProgress(task);
        saveState();
        render();
      }
    });

    el.taskList.addEventListener('input', (e) => {
      const target = e.target;
      if (target.dataset.action === 'slide-progress') {
        const pctLabel = target.parentElement.querySelector('.progress-pct');
        if (pctLabel) pctLabel.textContent = `${target.value}%`;
      }
    });

    el.taskList.addEventListener('submit', (e) => {
      const form = e.target.closest('[data-action="add-step-form"]');
      if (!form) return;
      e.preventDefault();
      const task = findTask(form.dataset.taskId);
      const input = form.querySelector('input');
      const text = input ? input.value.trim() : '';
      if (!task || !text) return;

      task.subtasks.push({ id: uid(), text, done: false });
      state.expandedTaskIds.add(task.id);
      syncTaskProgress(task);
      saveState();
      render();
    });

    // Modal events
    el.editForm.addEventListener('submit', saveEditModal);
    el.btnCloseModal.addEventListener('click', closeEditModal);
    el.btnCancelModal.addEventListener('click', closeEditModal);
    el.editModal.addEventListener('click', (e) => {
      if (e.target === el.editModal) closeEditModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !el.editModal.classList.contains('hidden')) {
        closeEditModal();
      }
    });
  }

  // Bootstrap
  formatDateHeader();
  initTheme();
  loadState();
  bindEvents();
  render();
})();
