/* KEEPTRACK - COMPLETE JAVASCRIPT
   Phases 1-4: dashboard, task CRUD, search, filters,
   upcoming deadlines, calendar, analytics and weekly chart.
*/

"use strict";

// ------------------------------
// 1. DOM ELEMENTS
// ------------------------------
const taskModal = document.getElementById("taskModal");
const modalTitle = document.getElementById("modalTitle");
const taskForm = document.getElementById("taskForm");
const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskDueDate = document.getElementById("taskDueDate");
const taskDueTime = document.getElementById("taskDueTime");
const taskReminder = document.getElementById("taskReminder");
const taskRepeat = document.getElementById("taskRepeat");
const reminderList = document.getElementById("reminderList");
const notificationStatus = document.getElementById("notificationStatus");
const enableNotificationsButton = document.getElementById("enableNotifications");
const taskList = document.getElementById("taskList");
const toast = document.getElementById("toast");

const taskSearch = document.getElementById("taskSearch");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");
const sortTasks = document.getElementById("sortTasks");
const upcomingTasks = document.getElementById("upcomingTasks");
const taskCount = document.getElementById("taskCount");
const taskSectionTitle = document.getElementById("taskSectionTitle");

const calendarGrid = document.getElementById("calendarGrid");
const calendarMonth = document.getElementById("calendarMonth");
const selectedDateTitle = document.getElementById("selectedDateTitle");
const selectedDateTasks = document.getElementById("selectedDateTasks");

const analyticsTotal = document.getElementById("analyticsTotal");
const analyticsCompleted = document.getElementById("analyticsCompleted");
const analyticsPending = document.getElementById("analyticsPending");
const analyticsRate = document.getElementById("analyticsRate");
const analyticsProgressBar = document.getElementById("analyticsProgressBar");
const analyticsProgressText = document.getElementById("analyticsProgressText");
const highPriorityCount = document.getElementById("highPriorityCount");
const mediumPriorityCount = document.getElementById("mediumPriorityCount");
const lowPriorityCount = document.getElementById("lowPriorityCount");
const weeklyChart = document.getElementById("weeklyChart");

// ------------------------------
// 2. APP STATE AND STORAGE
// ------------------------------
const TASK_STORAGE_KEY = "keepTrackTasks";
const THEME_STORAGE_KEY = "keepTrackTheme";

function loadTasks() {
    try {
        const stored = JSON.parse(localStorage.getItem(TASK_STORAGE_KEY) || "[]");
        if (!Array.isArray(stored)) return [];
        return stored.map(task => ({
            id: String(task.id || makeId()),
            title: String(task.title || ""),
            description: String(task.description || ""),
            priority: ["high", "medium", "low"].includes(task.priority) ? task.priority : "medium",
            dueDate: task.dueDate || "",
            dueTime: task.dueTime || "",
            reminderAt: task.reminderAt || "",
            repeat: ["none", "daily", "weekly", "monthly"].includes(task.repeat) ? task.repeat : "none",
            reminderNotifiedAt: task.reminderNotifiedAt || null,
            nextOccurrenceCreated: Boolean(task.nextOccurrenceCreated),
            completed: Boolean(task.completed),
            createdAt: task.createdAt || new Date().toISOString(),
            completedAt: task.completedAt || null
        }));
    } catch (error) {
        console.error("Could not load saved tasks:", error);
        return [];
    }
}

let tasks = loadTasks();
let editingTaskId = null;
let activeQuickFilter = "all";
let displayedMonth = new Date();
displayedMonth.setDate(1);
let selectedDate = getLocalDateString(new Date());
let toastTimer = null;

function makeId() {
    return (window.crypto && crypto.randomUUID)
        ? crypto.randomUUID()
        : `task-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function saveTasks() {
    localStorage.setItem(TASK_STORAGE_KEY, JSON.stringify(tasks));
}

// ------------------------------
// 3. GENERAL HELPERS
// ------------------------------
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;", "<": "&lt;", ">": "&gt;",
            '"': "&quot;", "'": "&#039;"
        };
        return entities[character];
    });
}

function formatTaskDate(dateString) {
    if (!dateString) return "";
    const date = new Date(`${dateString}T00:00:00`);
    if (Number.isNaN(date.getTime())) return dateString;
    return date.toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric"
    });
}

function getLocalDateString(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

// ------------------------------
// 4. THEME AND DATE
// ------------------------------
function applyTheme(theme) {
    document.body.classList.toggle("dark", theme === "dark");
    const isDark = theme === "dark";
    document.getElementById("themeIcon").className =
        isDark ? "fa-regular fa-sun" : "fa-regular fa-moon";
    document.getElementById("themeText").textContent =
        isDark ? "Light mode" : "Dark mode";
}

function initializeTheme() {
    const savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "light";
    applyTheme(savedTheme);
}

document.getElementById("themeToggle").addEventListener("click", () => {
    const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    applyTheme(nextTheme);
});

document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-IN", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
    }).toUpperCase();

// ------------------------------
// 5. TASK MODAL: ADD AND EDIT
// ------------------------------
function openTaskModal(task = null) {
    taskForm.reset();
    editingTaskId = task ? task.id : null;

    if (task) {
        modalTitle.textContent = "Edit task";
        taskTitle.value = task.title;
        taskDescription.value = task.description;
        taskPriority.value = task.priority;
        taskDueDate.value = task.dueDate || "";
        taskDueTime.value = task.dueTime || "";
        taskReminder.value = task.reminderAt || "";
        taskRepeat.value = task.repeat || "none";
    } else {
        modalTitle.textContent = "Create a task";
        taskPriority.value = "medium";
        taskRepeat.value = "none";
    }

    taskModal.classList.add("open");
    taskModal.setAttribute("aria-hidden", "false");
    setTimeout(() => taskTitle.focus(), 50);
}

function closeTaskModal() {
    taskModal.classList.remove("open");
    taskModal.setAttribute("aria-hidden", "true");
    taskForm.reset();
    editingTaskId = null;
}

document.getElementById("openTaskModal").addEventListener("click", () => openTaskModal());
document.getElementById("closeModal").addEventListener("click", closeTaskModal);
document.getElementById("cancelModal").addEventListener("click", closeTaskModal);

taskModal.addEventListener("click", event => {
    if (event.target === taskModal) closeTaskModal();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape" && taskModal.classList.contains("open")) {
        closeTaskModal();
    }
});

taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = taskTitle.value.trim();
    if (!title) {
        taskTitle.focus();
        showToast("Please enter a task title.");
        return;
    }

    const now = new Date().toISOString();

    if (editingTaskId) {
        const task = tasks.find(item => item.id === editingTaskId);
        if (!task) return;

        task.title = title;
        task.description = taskDescription.value.trim();
        task.priority = taskPriority.value;
        task.dueDate = taskDueDate.value;
        task.dueTime = taskDueTime.value;
        task.reminderAt = taskReminder.value;
        task.repeat = taskRepeat.value;
        task.reminderNotifiedAt = null;
        showToast("Task updated successfully.");
    } else {
        tasks.unshift({
            id: makeId(),
            title,
            description: taskDescription.value.trim(),
            priority: taskPriority.value,
            dueDate: taskDueDate.value,
            dueTime: taskDueTime.value,
            reminderAt: taskReminder.value,
            repeat: taskRepeat.value,
            reminderNotifiedAt: null,
            completed: false,
            createdAt: now,
            completedAt: null
        });
        showToast("Task added successfully.");
    }

    saveTasks();
    closeTaskModal();
    refreshApp();
});

// ------------------------------
// 6. TASK SEARCH, FILTER, SORT AND RENDER
// ------------------------------
function getFilteredTasks() {
    const searchText = taskSearch.value.toLowerCase().trim();
    const status = statusFilter.value;
    const priority = priorityFilter.value;
    const sorting = sortTasks.value;

    let filtered = tasks.filter(task => {
        const matchesSearch =
            task.title.toLowerCase().includes(searchText) ||
            task.description.toLowerCase().includes(searchText);

        const matchesStatus =
            status === "all" ||
            (status === "pending" && !task.completed) ||
            (status === "completed" && task.completed);

        const matchesPriority = priority === "all" || task.priority === priority;

        const matchesQuick =
            activeQuickFilter === "all" ||
            (activeQuickFilter === "pending" && !task.completed) ||
            (activeQuickFilter === "completed" && task.completed) ||
            (activeQuickFilter === "high" && task.priority === "high");

        return matchesSearch && matchesStatus && matchesPriority && matchesQuick;
    });

    if (sorting === "earliest") {
        filtered.sort((a, b) => {
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return a.dueDate.localeCompare(b.dueDate);
        });
    } else if (sorting === "latest") {
        filtered.sort((a, b) => {
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return b.dueDate.localeCompare(a.dueDate);
        });
    } else if (sorting === "oldest") {
        filtered.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else {
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return filtered;
}

function renderTasks() {
    const filteredTasks = getFilteredTasks();
    taskList.innerHTML = "";
    taskCount.textContent = `${filteredTasks.length} ${filteredTasks.length === 1 ? "task" : "tasks"}`;

    const filterLabel = {
        all: "All tasks", pending: "Pending tasks",
        completed: "Completed tasks", high: "High-priority tasks"
    };
    taskSectionTitle.textContent = filterLabel[activeQuickFilter];

    if (filteredTasks.length === 0) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.innerHTML = `<i class="fa-regular fa-clipboard"></i><h3>No tasks found</h3><p>Try another search or add a new task.</p>`;
        taskList.appendChild(empty);
        return;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    filteredTasks.forEach(task => {
        const dueDate = task.dueDate ? new Date(`${task.dueDate}T00:00:00`) : null;
        const isOverdue = Boolean(dueDate && dueDate < today && !task.completed);

        const card = document.createElement("article");
        card.className = "task-card";
        if (task.completed) card.classList.add("completed");
        if (isOverdue) card.classList.add("overdue");

        const content = document.createElement("div");
        content.className = "task-content";

        const check = document.createElement("button");
        check.type = "button";
        check.className = "task-check";
        check.dataset.action = "toggle";
        check.dataset.id = task.id;
        check.setAttribute("aria-label", task.completed ? "Mark as pending" : "Mark as completed");
        check.setAttribute("aria-pressed", String(task.completed));
        check.textContent = task.completed ? "✓" : "";

        const info = document.createElement("div");
        info.className = "task-info";

        const title = document.createElement("h3");
        title.textContent = task.title;

        const description = document.createElement("p");
        description.textContent = task.description;

        const badge = document.createElement("span");
        badge.className = `priority-badge ${task.priority}`;
        badge.textContent = `${task.priority.toUpperCase()} PRIORITY`;

        info.append(title);
        if (task.description) info.append(description);
        info.append(badge);

        if (task.dueDate) {
            const due = document.createElement("div");
            due.className = "task-due-date";
            due.textContent = `Due: ${formatTaskDate(task.dueDate)}`;
            info.append(due);
        }

        if (task.repeat && task.repeat !== "none") {
            const repeatLabel = document.createElement("div");
            repeatLabel.className = "task-repeat-label";
            repeatLabel.innerHTML = `<i class="fa-solid fa-repeat"></i> Repeats ${task.repeat}`;
            info.append(repeatLabel);
        }

        if (task.reminderAt && !task.completed) {
            const reminderLabel = document.createElement("div");
            reminderLabel.className = "task-reminder-label";
            reminderLabel.innerHTML = `<i class="fa-regular fa-bell"></i> Reminder: ${escapeHTML(new Date(task.reminderAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }))}`;
            info.append(reminderLabel);
        }

        if (isOverdue) {
            const overdue = document.createElement("div");
            overdue.className = "overdue-label";
            overdue.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> Overdue`;
            info.append(overdue);
        }

        content.append(check, info);

        const actions = document.createElement("div");
        actions.className = "task-actions";

        const edit = document.createElement("button");
        edit.type = "button";
        edit.dataset.action = "edit";
        edit.dataset.id = task.id;
        edit.setAttribute("aria-label", "Edit task");
        edit.innerHTML = `<i class="fa-solid fa-pen"></i>`;

        const remove = document.createElement("button");
        remove.type = "button";
        remove.dataset.action = "delete";
        remove.dataset.id = task.id;
        remove.setAttribute("aria-label", "Delete task");
        remove.innerHTML = `<i class="fa-solid fa-trash"></i>`;

        actions.append(edit, remove);
        card.append(content, actions);
        taskList.appendChild(card);
    });
}

// One delegated click listener handles task card buttons.
taskList.addEventListener("click", event => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;

    const { action, id } = button.dataset;
    const task = tasks.find(item => item.id === id);
    if (!task) return;

    if (action === "toggle") {
        task.completed = !task.completed;
        task.completedAt = task.completed ? new Date().toISOString() : null;

        // Create exactly one next occurrence when a recurring task is completed.
        if (task.completed && task.repeat && task.repeat !== "none" && !task.nextOccurrenceCreated) {
            const nextTask = createNextRecurringTask(task);
            if (nextTask) {
                task.nextOccurrenceCreated = true;
                tasks.unshift(nextTask);
            }
        }

        saveTasks();
        refreshApp();
        showToast(task.completed
            ? (task.repeat !== "none" ? "Completed! Your next task is scheduled." : "Task completed!")
            : "Task marked as pending.");
    }

    if (action === "edit") {
        openTaskModal(task);
    }

    if (action === "delete") {
        const confirmed = window.confirm(`Delete "${task.title}"?`);
        if (!confirmed) return;
        tasks = tasks.filter(item => item.id !== id);
        saveTasks();
        refreshApp();
        showToast("Task deleted.");
    }
});

taskSearch.addEventListener("input", renderTasks);
statusFilter.addEventListener("change", renderTasks);
priorityFilter.addEventListener("change", renderTasks);
sortTasks.addEventListener("change", renderTasks);

document.querySelectorAll(".filter-tab").forEach(tab => {
    tab.addEventListener("click", () => {
        document.querySelectorAll(".filter-tab").forEach(item => item.classList.remove("active"));
        tab.classList.add("active");
        activeQuickFilter = tab.dataset.filter;
        renderTasks();
    });
});

document.getElementById("clearCompleted").addEventListener("click", () => {
    const completedCount = tasks.filter(task => task.completed).length;
    if (!completedCount) {
        showToast("There are no completed tasks to clear.");
        return;
    }
    if (!window.confirm(`Delete all ${completedCount} completed task(s)?`)) return;
    tasks = tasks.filter(task => !task.completed);
    saveTasks();
    refreshApp();
    showToast("Completed tasks cleared.");
});

// ------------------------------
// 7. UPCOMING DEADLINES
// ------------------------------
function renderUpcomingTasks() {
    upcomingTasks.innerHTML = "";

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(today.getDate() + 7);

    const upcoming = tasks
        .filter(task => {
            if (!task.dueDate || task.completed) return false;
            const due = new Date(`${task.dueDate}T00:00:00`);
            return due >= today && due <= nextWeek;
        })
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

    if (!upcoming.length) {
        upcomingTasks.innerHTML = `<p class="no-upcoming">No upcoming deadlines. You're all caught up!</p>`;
        return;
    }

    upcoming.forEach(task => {
        const item = document.createElement("div");
        item.className = "upcoming-item";
        const title = document.createElement("strong");
        title.textContent = task.title;
        const date = document.createElement("span");
        date.className = "upcoming-date";
        date.textContent = formatTaskDate(task.dueDate);
        item.append(title, date);
        upcomingTasks.appendChild(item);
    });
}

// ------------------------------
// 8. DASHBOARD STATISTICS
// ------------------------------
function updateStatistics() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    const percentage = total ? Math.round((completed / total) * 100) : 0;

    document.getElementById("totalTasks").textContent = total;
    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("completedTasks").textContent = completed;
    document.getElementById("progressPercent").textContent = `${percentage}%`;
    document.getElementById("progressLabel").textContent = `${percentage}%`;
    document.getElementById("progressBar").style.width = `${percentage}%`;
}

// ------------------------------
// 9. CALENDAR
// ------------------------------
function renderCalendar() {
    calendarGrid.innerHTML = "";

    const year = displayedMonth.getFullYear();
    const month = displayedMonth.getMonth();
    calendarMonth.textContent = displayedMonth.toLocaleDateString("en-IN", {
        month: "long", year: "numeric"
    });

    const firstDay = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const mondayStartOffset = (firstDay.getDay() + 6) % 7;

    for (let i = 0; i < mondayStartOffset; i++) {
        const blank = document.createElement("div");
        blank.className = "calendar-day empty";
        calendarGrid.appendChild(blank);
    }

    const todayString = getLocalDateString(new Date());

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateString = getLocalDateString(date);
        const dateTasks = tasks.filter(task => task.dueDate === dateString);

        const button = document.createElement("button");
        button.type = "button";
        button.className = "calendar-day";
        button.dataset.date = dateString;
        button.setAttribute("aria-label", `${formatTaskDate(dateString)}, ${dateTasks.length} tasks`);

        if (dateString === todayString) button.classList.add("today");
        if (dateString === selectedDate) button.classList.add("selected");

        const number = document.createElement("span");
        number.className = "calendar-day-number";
        number.textContent = day;
        button.appendChild(number);

        if (dateTasks.length) {
            const dot = document.createElement("span");
            dot.className = "calendar-task-indicator";
            const count = document.createElement("span");
            count.className = "calendar-task-count";
            count.textContent = `${dateTasks.length} task${dateTasks.length === 1 ? "" : "s"}`;
            button.append(dot, count);
        }
        calendarGrid.appendChild(button);
    }

    renderSelectedDateTasks();
}

function renderSelectedDateTasks() {
    selectedDateTasks.innerHTML = "";
    selectedDateTitle.textContent = `Tasks for ${formatTaskDate(selectedDate)}`;

    const dateTasks = tasks.filter(task => task.dueDate === selectedDate);
    if (!dateTasks.length) {
        selectedDateTasks.innerHTML = `<p class="no-date-tasks">No tasks scheduled for this date.</p>`;
        return;
    }

    dateTasks.forEach(task => {
        const item = document.createElement("div");
        item.className = "selected-date-task";
        const title = document.createElement("strong");
        title.textContent = task.title;
        const details = document.createElement("p");
        details.textContent = `${task.priority.toUpperCase()} PRIORITY · ${task.completed ? "Completed" : "Pending"}`;
        item.append(title, details);
        selectedDateTasks.appendChild(item);
    });
}

document.getElementById("prevMonth").addEventListener("click", () => {
    displayedMonth.setMonth(displayedMonth.getMonth() - 1);
    renderCalendar();
});

document.getElementById("nextMonth").addEventListener("click", () => {
    displayedMonth.setMonth(displayedMonth.getMonth() + 1);
    renderCalendar();
});

calendarGrid.addEventListener("click", event => {
    const button = event.target.closest("button[data-date]");
    if (!button) return;
    selectedDate = button.dataset.date;
    renderCalendar();
});

// ------------------------------
// 10. PRODUCTIVITY ANALYTICS
// ------------------------------
function renderAnalytics() {
    const total = tasks.length;
    const completed = tasks.filter(task => task.completed).length;
    const pending = total - completed;
    const rate = total ? Math.round((completed / total) * 100) : 0;

    analyticsTotal.textContent = total;
    analyticsCompleted.textContent = completed;
    analyticsPending.textContent = pending;
    analyticsRate.textContent = `${rate}%`;
    analyticsProgressBar.style.width = `${rate}%`;
    analyticsProgressText.textContent = `${rate}% of your tasks completed`;

    highPriorityCount.textContent = tasks.filter(task => task.priority === "high").length;
    mediumPriorityCount.textContent = tasks.filter(task => task.priority === "medium").length;
    lowPriorityCount.textContent = tasks.filter(task => task.priority === "low").length;

    renderWeeklyChart();
}

function renderWeeklyChart() {
    weeklyChart.innerHTML = "";
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const data = [];

    for (let offset = 6; offset >= 0; offset--) {
        const date = new Date(today);
        date.setDate(today.getDate() - offset);
        const dateString = getLocalDateString(date);

        const count = tasks.filter(task => {
            if (!task.completed || !task.completedAt) return false;
            const completedDate = new Date(task.completedAt);
            return getLocalDateString(completedDate) === dateString;
        }).length;

        data.push({
            day: date.toLocaleDateString("en-IN", { weekday: "short" }),
            count
        });
    }

    const maximum = Math.max(...data.map(item => item.count), 1);

    data.forEach(item => {
        const column = document.createElement("div");
        column.className = "chart-column";

        const area = document.createElement("div");
        area.className = "chart-bar-area";

        const bar = document.createElement("div");
        bar.className = "chart-bar";
        const height = item.count === 0 ? 3 : Math.max((item.count / maximum) * 112, 8);
        bar.style.height = `${height}px`;
        bar.title = `${item.count} completed`;

        const count = document.createElement("strong");
        count.textContent = item.count;

        const day = document.createElement("span");
        day.textContent = item.day;

        area.appendChild(bar);
        column.append(area, count, day);
        weeklyChart.appendChild(column);
    });
}

// ------------------------------
// 11. RECURRING TASKS AND NOTIFICATIONS
// ------------------------------
function addRepeatInterval(dateString, repeat) {
    if (!dateString) return "";
    const date = new Date(`${dateString}T12:00:00`);
    if (repeat === "daily") date.setDate(date.getDate() + 1);
    if (repeat === "weekly") date.setDate(date.getDate() + 7);
    if (repeat === "monthly") {
        const originalDay = date.getDate();
        date.setDate(1);
        date.setMonth(date.getMonth() + 1);
        const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
        date.setDate(Math.min(originalDay, lastDay));
    }
    return getLocalDateString(date);
}

function createNextRecurringTask(task) {
    const nextDueDate = addRepeatInterval(task.dueDate, task.repeat);
    let nextReminder = "";

    // Keep the reminder's time-of-day and its offset from the due date.
    if (task.reminderAt && task.dueDate) {
        const oldDue = new Date(`${task.dueDate}T${task.dueTime || "23:59"}`);
        const oldReminder = new Date(task.reminderAt);
        const offset = oldReminder.getTime() - oldDue.getTime();
        const newDue = new Date(`${nextDueDate}T${task.dueTime || "23:59"}`);
        nextReminder = new Date(newDue.getTime() + offset);
        const local = new Date(nextReminder.getTime() - nextReminder.getTimezoneOffset() * 60000);
        nextReminder = local.toISOString().slice(0, 16);
    } else if (task.reminderAt) {
        const reminderDate = new Date(task.reminderAt);
        if (task.repeat === "daily") reminderDate.setDate(reminderDate.getDate() + 1);
        if (task.repeat === "weekly") reminderDate.setDate(reminderDate.getDate() + 7);
        if (task.repeat === "monthly") reminderDate.setMonth(reminderDate.getMonth() + 1);
        const local = new Date(reminderDate.getTime() - reminderDate.getTimezoneOffset() * 60000);
        nextReminder = local.toISOString().slice(0, 16);
    }

    return {
        ...task,
        id: makeId(),
        dueDate: nextDueDate,
        reminderAt: nextReminder,
        reminderNotifiedAt: null,
        nextOccurrenceCreated: false,
        completed: false,
        completedAt: null,
        createdAt: new Date().toISOString()
    };
}

function updateNotificationStatus() {
    if (!("Notification" in window)) {
        notificationStatus.textContent = "Browser notifications unavailable";
        enableNotificationsButton.disabled = true;
        return;
    }
    const permission = Notification.permission;
    notificationStatus.textContent = permission === "granted"
        ? "Notifications enabled" : permission === "denied"
            ? "Notifications blocked in browser settings" : "Notifications not enabled";
    enableNotificationsButton.innerHTML = permission === "granted"
        ? '<i class="fa-solid fa-bell"></i><span>Notifications enabled</span>'
        : '<i class="fa-regular fa-bell"></i><span>Enable reminders</span>';
    enableNotificationsButton.disabled = permission === "granted";
}

enableNotificationsButton.addEventListener("click", async () => {
    if (!("Notification" in window)) {
        showToast("This browser does not support notifications.");
        return;
    }
    try {
        const permission = await Notification.requestPermission();
        updateNotificationStatus();
        showToast(permission === "granted"
            ? "Notifications enabled. You will receive reminders while KeepTrack is open."
            : "Notification permission was not granted.");
    } catch (error) {
        console.error("Notification permission error:", error);
        showToast("Could not enable notifications.");
    }
});

function renderReminderList() {
    if (!reminderList) return;
    reminderList.innerHTML = "";
    const upcoming = tasks
        .filter(task => task.reminderAt && !task.completed)
        .sort((a, b) => new Date(a.reminderAt) - new Date(b.reminderAt));

    if (!upcoming.length) {
        reminderList.innerHTML = '<p class="no-reminders">No reminders scheduled. Add a reminder while creating or editing a task.</p>';
        return;
    }

    upcoming.slice(0, 5).forEach(task => {
        const item = document.createElement("div");
        item.className = "reminder-item";
        const title = document.createElement("strong");
        title.textContent = task.title;
        const time = document.createElement("span");
        time.textContent = new Date(task.reminderAt).toLocaleString("en-IN", {
            day: "numeric", month: "short", hour: "numeric", minute: "2-digit"
        });
        item.append(title, time);
        reminderList.appendChild(item);
    });
}

function checkTaskReminders() {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const now = Date.now();
    let changed = false;

    tasks.forEach(task => {
        if (!task.reminderAt || task.completed || task.reminderNotifiedAt) return;
        const reminderTime = new Date(task.reminderAt).getTime();
        if (!Number.isFinite(reminderTime) || reminderTime > now) return;

        // Mark first to prevent duplicate notifications if the browser fires twice.
        task.reminderNotifiedAt = new Date().toISOString();
        changed = true;
        try {
            new Notification(`KeepTrack reminder: ${task.title}`, {
                body: task.description || "Your scheduled task is due for attention.",
                tag: `keeptrack-${task.id}`
            });
        } catch (error) {
            console.error("Could not show notification:", error);
        }
        showToast(`Reminder: ${task.title}`);
    });

    if (changed) saveTasks();
}

// Check once on startup and then once per minute while this page remains open.
function startReminderChecks() {
    updateNotificationStatus();
    checkTaskReminders();
    renderReminderList();
    window.setInterval(() => {
        checkTaskReminders();
        renderReminderList();
    }, 30000);
}

// ------------------------------
// 11. REFRESH ALL APP SECTIONS
// ------------------------------
function refreshApp() {
    renderTasks();
    renderUpcomingTasks();
    updateStatistics();
    renderCalendar();
    renderAnalytics();
    renderReminderList();
}

// ------------------------------
// 12. SIDEBAR NAVIGATION
// ------------------------------
document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
        document.querySelectorAll(".nav-link").forEach(item => item.classList.remove("active"));
        link.classList.add("active");
        document.getElementById("sidebar").classList.remove("open");
    });
});

document.getElementById("mobileMenu").addEventListener("click", () => {
    document.getElementById("sidebar").classList.toggle("open");
});

// ------------------------------
// 13. INITIALIZE APPLICATION
// ------------------------------
function initializeApp() {
    initializeTheme();
    refreshApp();
    startReminderChecks();
}

initializeApp();
