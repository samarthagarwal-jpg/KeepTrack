
/* ==========================================
   KEEPTRACK - PHASE 2
   Complete Task Management Application
========================================== */


/* ==========================================
   1. SELECT HTML ELEMENTS
========================================== */

const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeText = document.getElementById("themeText");

const currentDate = document.getElementById("currentDate");

const addTaskBtn = document.getElementById("addTaskBtn");
const taskModal = document.getElementById("taskModal");
const closeModal = document.getElementById("closeModal");
const cancelModal = document.getElementById("cancelModal");

const taskForm = document.getElementById("taskForm");
const modalTitle = document.getElementById("modalTitle");
const saveTaskBtn = document.getElementById("saveTaskBtn");

const taskTitle = document.getElementById("taskTitle");
const taskDescription = document.getElementById("taskDescription");
const taskPriority = document.getElementById("taskPriority");
const taskDueDate = document.getElementById("taskDueDate");

const taskList = document.getElementById("taskList");

// Phase 3 DOM elements

const taskSearch = document.getElementById("taskSearch");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");
const sortTasks = document.getElementById("sortTasks");

const upcomingTasks = document.getElementById("upcomingTasks");
const taskCount = document.getElementById("taskCount");
const taskSectionTitle = document.getElementById("taskSectionTitle");

let activeQuickFilter = "all";


/* ==========================================
   2. APPLICATION DATA
========================================== */

// Load saved tasks from LocalStorage.
// If no saved tasks exist, start with an empty array.

let tasks = JSON.parse(localStorage.getItem("keepTrackTasks")) || [];

// Stores the ID of the task being edited.
// null means we are creating a new task.

let editingTaskId = null;


/* ==========================================
   3. SAVE TASKS
========================================== */

function saveTasks() {

    localStorage.setItem(
        "keepTrackTasks",
        JSON.stringify(tasks)
    );

}


/* ==========================================
   4. THEME MANAGEMENT
========================================== */

const savedTheme = localStorage.getItem("keepTrackTheme");

if (savedTheme === "dark") {
    document.body.classList.add("dark");
}

function updateThemeUI() {

    const isDark = document.body.classList.contains("dark");

    if (isDark) {

        themeIcon.className = "fa-solid fa-sun";
        themeText.textContent = "Light Mode";

    } else {

        themeIcon.className = "fa-solid fa-moon";
        themeText.textContent = "Dark Mode";

    }

}

themeToggle.addEventListener("click", () => {

    document.body.classList.toggle("dark");

    const currentTheme =
        document.body.classList.contains("dark")
            ? "dark"
            : "light";

    localStorage.setItem("keepTrackTheme", currentTheme);

    updateThemeUI();

});

updateThemeUI();


/* ==========================================
   5. CURRENT DATE
========================================== */

function updateCurrentDate() {

    const today = new Date();

    currentDate.textContent = today.toLocaleDateString(
        "en-IN",
        {
            day: "numeric",
            month: "short",
            year: "numeric"
        }
    );

}

updateCurrentDate();


/* ==========================================
   6. OPEN TASK MODAL
========================================== */

function openModal() {

    taskModal.classList.add("show");

    // Automatically focus on title input
    setTimeout(() => {
        taskTitle.focus();
    }, 200);

}


/* ==========================================
   7. CLOSE TASK MODAL
========================================== */

function closeTaskModal() {

    taskModal.classList.remove("show");

    taskForm.reset();

    editingTaskId = null;

    modalTitle.textContent = "Create New Task";

    saveTaskBtn.innerHTML =
        '<i class="fa-solid fa-plus"></i> Add Task';

}


/* ==========================================
   8. ADD TASK BUTTON
========================================== */

addTaskBtn.addEventListener("click", () => {

    editingTaskId = null;

    taskForm.reset();

    modalTitle.textContent = "Create New Task";

    saveTaskBtn.innerHTML =
        '<i class="fa-solid fa-plus"></i> Add Task';

    openModal();

});


/* ==========================================
   9. CLOSE MODAL EVENTS
========================================== */

closeModal.addEventListener("click", closeTaskModal);

cancelModal.addEventListener("click", closeTaskModal);


// Close modal when clicking outside it

taskModal.addEventListener("click", (event) => {

    if (event.target === taskModal) {
        closeTaskModal();
    }

});


// Close modal using Escape key

document.addEventListener("keydown", (event) => {

    if (event.key === "Escape" &&
        taskModal.classList.contains("show")) {

        closeTaskModal();

    }

});


/* ==========================================
   10. ADD / UPDATE TASK
========================================== */

taskForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const title = taskTitle.value.trim();
    const description = taskDescription.value.trim();
    const priority = taskPriority.value;
    const dueDate = taskDueDate.value;

    // Prevent empty task titles

    if (!title) {

        showToast("Please enter a task title.", true);
        taskTitle.focus();
        return;

    }


    // EDIT EXISTING TASK

    if (editingTaskId !== null) {

        const task = tasks.find(
            item => item.id === editingTaskId
        );

        if (task) {

            task.title = title;
            task.description = description;
            task.priority = priority;
            task.dueDate = dueDate;

            showToast("Task updated successfully!");

        }

    }

    // CREATE NEW TASK

    else {

        const newTask = {

            id: crypto.randomUUID(),

            title: title,

            description: description,

            priority: priority,

            dueDate: dueDate,

            completed: false,

            createdAt: new Date().toISOString()

        };

        tasks.push(newTask);

        showToast("New task added successfully!");

    }


    // Save changes

    saveTasks();

    // Update dashboard

    renderTasks();

    updateStatistics();

    // Close modal

    closeTaskModal();

});


/* ==========================================
   11. RENDER TASK CARDS
========================================== */

function renderTasks() {

    const taskList = document.getElementById("taskList");

    // Get search input
    const searchText = taskSearch.value.toLowerCase().trim();

    // Get selected filters
    const status = statusFilter.value;
    const priority = priorityFilter.value;
    const sorting = sortTasks.value;

    // Filter tasks
    let filteredTasks = tasks.filter(task => {

        const matchesSearch =
            task.title.toLowerCase().includes(searchText) ||
            (task.description || "").toLowerCase().includes(searchText);

        const matchesStatus =
            status === "all" ||
            (status === "pending" && !task.completed) ||
            (status === "completed" && task.completed);

        const matchesPriority =
            priority === "all" ||
            task.priority === priority;

        const matchesQuickFilter =
            activeQuickFilter === "all" ||
            (activeQuickFilter === "pending" && !task.completed) ||
            (activeQuickFilter === "completed" && task.completed) ||
            (activeQuickFilter === "high" && task.priority === "high");

        return matchesSearch &&
               matchesStatus &&
               matchesPriority &&
               matchesQuickFilter;
    });

    // Sort tasks by due date
    if (sorting === "earliest") {

        filteredTasks.sort((a, b) => {
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;

            return new Date(a.dueDate) - new Date(b.dueDate);
        });

    } else if (sorting === "latest") {

        filteredTasks.sort((a, b) => {
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;

            return new Date(b.dueDate) - new Date(a.dueDate);
        });

    }

    // Clear previous cards
    taskList.innerHTML = "";

    // Update count
    taskCount.textContent =
        `${filteredTasks.length} ${filteredTasks.length === 1 ? "task" : "tasks"}`;

    // Empty state
    if (filteredTasks.length === 0) {

        taskList.innerHTML = `
            <div class="empty-state">
                <i class="fa-solid fa-clipboard-list"></i>
                <h3>No tasks found</h3>
                <p>Try changing your search or filters.</p>
            </div>
        `;

        return;
    }

    // Create task cards
    filteredTasks.forEach(task => {

        const card = document.createElement("div");

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const dueDate = task.dueDate
            ? new Date(task.dueDate + "T00:00:00")
            : null;

        const isOverdue =
            dueDate &&
            dueDate < today &&
            !task.completed;

        card.className = "task-card";

        if (task.completed) {
            card.classList.add("completed");
        }

        if (isOverdue) {
            card.classList.add("overdue");
        }

        const priorityClass =
            ["high", "medium", "low"].includes(task.priority)
                ? task.priority
                : "low";

        card.innerHTML = `
            <div class="task-content">

                <button
                    class="task-check"
                    data-action="toggle"
                    data-id="${task.id}"
                    aria-label="Toggle task completion"
                    aria-pressed="${task.completed}"
                >
                    ${task.completed ? "✓" : ""}
                </button>

                <div class="task-info">

                    <h3>${escapeHTML(task.title)}</h3>

                    <p>${escapeHTML(task.description || "")}</p>

                    <span class="priority-badge ${priorityClass}">
                        ${priorityClass.toUpperCase()}
                    </span>

                    ${
                        task.dueDate
                        ? `<div class="task-due-date">
                            Due: ${formatTaskDate(task.dueDate)}
                           </div>`
                        : ""
                    }

                    ${
                        isOverdue
                        ? `<div class="overdue-label">
                            <i class="fa-solid fa-triangle-exclamation"></i>
                            Overdue
                           </div>`
                        : ""
                    }

                </div>

            </div>

            <div class="task-actions">

                <button
                    data-action="edit"
                    data-id="${task.id}"
                    aria-label="Edit task"
                >
                    <i class="fa-solid fa-pen"></i>
                </button>

                <button
                    data-action="delete"
                    data-id="${task.id}"
                    aria-label="Delete task"
                >
                    <i class="fa-solid fa-trash"></i>
                </button>

            </div>
        `;

        taskList.appendChild(card);

    });

}


/* ==========================================
   12. COMPLETE / UNCOMPLETE TASK
========================================== */

function toggleTask(taskId) {

    const task = tasks.find(
        item => item.id === taskId
    );

    if (!task) return;

    task.completed = !task.completed;

    saveTasks();

    renderTasks();

    updateStatistics();

    if (task.completed) {

        showToast("Great work! Task completed.");

    } else {

        showToast("Task moved back to pending.");

    }

}


/* ==========================================
   13. EDIT TASK
========================================== */

function editTask(taskId) {

    const task = tasks.find(
        item => item.id === taskId
    );

    if (!task) return;


    editingTaskId = taskId;


    // Fill existing task details into form

    taskTitle.value = task.title;

    taskDescription.value = task.description;

    taskPriority.value = task.priority;

    taskDueDate.value = task.dueDate || "";


    // Change modal heading and button

    modalTitle.textContent = "Edit Your Task";

    saveTaskBtn.innerHTML =
        '<i class="fa-solid fa-floppy-disk"></i> Update Task';


    openModal();

}


/* ==========================================
   14. DELETE TASK
========================================== */

function deleteTask(taskId) {

    const task = tasks.find(
        item => item.id === taskId
    );

    if (!task) return;

    const confirmed = confirm(
        `Are you sure you want to delete "${task.title}"?`
    );

    if (!confirmed) return;


    // Remove selected task

    tasks = tasks.filter(
        item => item.id !== taskId
    );


    saveTasks();

    renderTasks();

    updateStatistics();

    showToast("Task deleted successfully!");

}


/* ==========================================
   15. TASK BUTTON EVENT DELEGATION
========================================== */

// One listener handles buttons for all task cards.

taskList.addEventListener("click", (event) => {

    const card = event.target.closest(".task-card");

    if (!card) return;

    const taskId = card.dataset.id;

    const actionButton = event.target.closest(
        ".task-action-btn"
    );


    // EDIT OR DELETE

    if (actionButton) {

        const action = actionButton.dataset.action;

        if (action === "edit") {
            editTask(taskId);
        }

        if (action === "delete") {
            deleteTask(taskId);
        }

        return;

    }


    // COMPLETE TASK

    if (event.target.closest(".task-check")) {

        toggleTask(taskId);

    }

});


/* ==========================================
   16. UPDATE DASHBOARD STATISTICS
========================================== */

function updateStatistics() {

    const total = tasks.length;

    const completed = tasks.filter(
        task => task.completed
    ).length;

    const pending = total - completed;

    const percentage = total === 0
        ? 0
        : Math.round((completed / total) * 100);


    // Update dashboard cards

    document.getElementById("totalTasks").textContent = total;

    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("completedTasks").textContent = completed;

    document.getElementById("progressPercent").textContent =
        percentage + "%";


    // Update progress text

    document.getElementById("progressText").textContent =
        `${completed} of ${total} tasks`;


    // Update progress bar

    document.getElementById("progressBar").style.width =
        percentage + "%";

}


/* ==========================================
   17. TOAST NOTIFICATIONS
========================================== */

let toastTimer;

function showToast(message, isError = false) {

    // Remove previous toast

    const previousToast = document.querySelector(".toast");

    if (previousToast) {
        previousToast.remove();
    }

    clearTimeout(toastTimer);


    const toast = document.createElement("div");

    toast.className = isError ? "toast error" : "toast";


    const icon = document.createElement("i");

    icon.className = isError
        ? "fa-solid fa-circle-exclamation"
        : "fa-solid fa-circle-check";


    const text = document.createElement("span");

    text.textContent = message;

    toast.append(icon, text);

    document.body.appendChild(toast);


    toastTimer = setTimeout(() => {

        toast.style.opacity = "0";
        toast.style.transform = "translateY(15px)";

        setTimeout(() => toast.remove(), 300);

    }, 2500);

}


/* ==========================================
   18. SIDEBAR NAVIGATION
========================================== */

const menuLinks = document.querySelectorAll(".menu-link");

menuLinks.forEach(link => {

    link.addEventListener("click", () => {

        menuLinks.forEach(item => {
            item.classList.remove("active");
        });

        link.classList.add("active");

    });

});

function escapeHTML(value) {

    return String(value).replace(/[&<>"']/g, character => {

        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];

    });

}


function formatTaskDate(date) {

    const formattedDate = new Date(date + "T00:00:00");

    return formattedDate.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });

}


// Search tasks
taskSearch.addEventListener("input", () => {
    renderTasks();
});


// Status filter
statusFilter.addEventListener("change", () => {
    renderTasks();
});


// Priority filter
priorityFilter.addEventListener("change", () => {
    renderTasks();
});


// Sorting
sortTasks.addEventListener("change", () => {
    renderTasks();
});


// Quick filter tabs
document.querySelectorAll(".filter-tab").forEach(tab => {

    tab.addEventListener("click", () => {

        document.querySelectorAll(".filter-tab").forEach(item => {
            item.classList.remove("active");
        });

        tab.classList.add("active");

        activeQuickFilter = tab.dataset.filter;

        renderTasks();

    });

});

function renderUpcomingTasks() {

    upcomingTasks.innerHTML = "";

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const nextWeek = new Date(today);

    nextWeek.setDate(today.getDate() + 7);

    const upcoming = tasks.filter(task => {

        if (!task.dueDate || task.completed) {
            return false;
        }

        const dueDate = new Date(task.dueDate + "T00:00:00");

        return dueDate >= today && dueDate <= nextWeek;

    });

    upcoming.sort((a, b) => {

        return new Date(a.dueDate) - new Date(b.dueDate);

    });

    if (upcoming.length === 0) {

        upcomingTasks.innerHTML = `
            <p class="no-upcoming">
                No upcoming deadlines. You're all caught up!
            </p>
        `;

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



/* ==========================================
   19. INITIALIZE APPLICATION
========================================== */

function initializeApp() {

    renderTasks();

    updateStatistics();

    console.log("KeepTrack is running successfully!");

}

initializeApp();
