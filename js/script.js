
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

    // Clear previous task cards

    taskList.replaceChildren();


    // Show empty message when no tasks exist

    if (tasks.length === 0) {

        const emptyState = document.createElement("div");
        emptyState.className = "empty-state";

        const icon = document.createElement("i");
        icon.className = "fa-solid fa-clipboard-list";

        const heading = document.createElement("h3");
        heading.textContent = "No tasks yet!";

        const message = document.createElement("p");
        message.textContent =
            "Add your first task and start being productive.";

        emptyState.append(icon, heading, message);

        taskList.appendChild(emptyState);

        return;

    }


    // Display tasks: pending first, completed last

    const sortedTasks = [...tasks].sort((a, b) => {

        return Number(a.completed) - Number(b.completed);

    });


    sortedTasks.forEach(task => {

        const card = document.createElement("div");

        card.className = "task-card";

        if (task.completed) {
            card.classList.add("completed");
        }


        // CHECKBOX

        const checkButton = document.createElement("button");

        checkButton.type = "button";
        checkButton.className = "task-check";

        checkButton.setAttribute(
            "aria-label",
            task.completed ? "Mark as incomplete" : "Complete task"
        );

        checkButton.setAttribute(
            "aria-pressed",
            String(task.completed)
        );

        if (task.completed) {
            checkButton.classList.add("checked");
        }

        const checkIcon = document.createElement("i");

        checkIcon.className = "fa-solid fa-check";

        checkButton.appendChild(checkIcon);


        // TASK CONTENT

        const content = document.createElement("div");

        content.className = "task-content";

        const heading = document.createElement("h3");

        heading.textContent = task.title;

        const description = document.createElement("p");

        description.textContent =
            task.description || "No description provided.";

        content.append(heading, description);


        // PRIORITY BADGE

        const priorityBadge = document.createElement("span");

        priorityBadge.className =
            `priority ${task.priority}`;

        priorityBadge.textContent =
            task.priority.charAt(0).toUpperCase() +
            task.priority.slice(1);


        // DUE DATE

        const time = document.createElement("span");

        time.className = "task-time";

        const timeIcon = document.createElement("i");

        if (task.completed) {

            timeIcon.className = "fa-solid fa-check-circle";
            time.append(timeIcon, document.createTextNode(" Done"));

        } else if (task.dueDate) {

            timeIcon.className = "fa-regular fa-calendar";

            const [year, month, day] = task.dueDate.split("-");

            time.append(
                timeIcon,
                document.createTextNode(` ${day}/${month}/${year}`)
            );

        } else {

            timeIcon.className = "fa-regular fa-clock";

            time.append(
                timeIcon,
                document.createTextNode(" No deadline")
            );

        }


        // EDIT AND DELETE BUTTONS

        const actions = document.createElement("div");

        actions.className = "task-actions";


        const editButton = document.createElement("button");

        editButton.type = "button";
        editButton.className = "task-action-btn";
        editButton.dataset.action = "edit";
        editButton.setAttribute("aria-label", "Edit task");
        editButton.innerHTML =
            '<i class="fa-solid fa-pen"></i>';


        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "task-action-btn delete";
        deleteButton.dataset.action = "delete";
        deleteButton.setAttribute("aria-label", "Delete task");
        deleteButton.innerHTML =
            '<i class="fa-solid fa-trash"></i>';


        actions.append(editButton, deleteButton);


        // Add everything to card

        card.dataset.id = task.id;

        card.append(
            checkButton,
            content,
            priorityBadge,
            time,
            actions
        );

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


/* ==========================================
   19. INITIALIZE APPLICATION
========================================== */

function initializeApp() {

    renderTasks();

    updateStatistics();

    console.log("KeepTrack is running successfully!");

}

initializeApp();
