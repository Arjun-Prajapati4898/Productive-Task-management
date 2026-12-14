
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

let currentFilter = "All";

// Save tasks
function saveToLocalStorage() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

// Load and display tasks
function loadFromLocalStorage() {
    renderTasks();
    updateStats();
}

// Add task
function addTask() {
    const input = document.getElementById("taskInput");
    const category = document.getElementById("category").value;
    const dueDate = document.getElementById("dueDate").value;

    const title = input.value.trim();

    if (!title) {
        alert("Please enter a task!");
        return;
    }

    tasks.push({
        id: Date.now().toString() + Math.random(),
        title: title,
        category: category,
        dueDate: dueDate,
        completed: false
    });

    input.value = "";
    document.getElementById("dueDate").value = "";

    saveToLocalStorage();
    renderTasks();
    updateStats();
}

// Display tasks
function renderTasks() {
    const list = document.getElementById("taskList");
    const search = document.getElementById("searchInput")
        .value.toLowerCase();

    list.innerHTML = "";

    let filteredTasks = tasks.filter(task => {
        const matchesFilter =
            currentFilter === "All" ||
            (currentFilter === "Active" && !task.completed) ||
            (currentFilter === "Completed" && task.completed);

        const matchesSearch =
            task.title.toLowerCase().includes(search) ||
            task.category.toLowerCase().includes(search);

        return matchesFilter && matchesSearch;
    });

    if (filteredTasks.length === 0) {
        list.innerHTML = '<div class="empty">No tasks found! 🎯</div>';
        return;
    }

    filteredTasks.forEach(task => {
        const div = document.createElement("div");

        div.className = "task" +
            (task.completed ? " completed" : "");

        div.draggable = true;
        div.dataset.id = task.id;

        const info = document.createElement("div");
        info.className = "task-info";

        const heading = document.createElement("h3");
        heading.textContent = task.title;

        const details = document.createElement("p");
        details.textContent = task.dueDate
            ? "Due: " + task.dueDate
            : "No due date";

        const category = document.createElement("span");
        category.className = "category";
        category.textContent = task.category;

        info.append(heading, details, category);

        const actions = document.createElement("div");
        actions.className = "actions";

        const completeBtn = document.createElement("button");
        completeBtn.textContent = task.completed
            ? "Undo" : "Complete";

        completeBtn.onclick = () => toggleTask(task.id);

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";
        editBtn.className = "edit";
        editBtn.onclick = () => editTask(task.id);

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";
        deleteBtn.className = "delete";
        deleteBtn.onclick = () => deleteTask(task.id);

        actions.append(completeBtn, editBtn, deleteBtn);
        div.append(info, actions);

        // Drag and drop
        div.addEventListener("dragstart", () => {
            div.classList.add("dragging");
        });

        div.addEventListener("dragend", () => {
            div.classList.remove("dragging");
            document.querySelectorAll(".task").forEach(item =>
                item.classList.remove("over")
            );
        });

        div.addEventListener("dragover", event => {
            event.preventDefault();
            div.classList.add("over");
        });

        div.addEventListener("dragleave", () => {
            div.classList.remove("over");
        });

        div.addEventListener("drop", event => {
            event.preventDefault();

            const draggedId = document.querySelector(".dragging")?.dataset.id;

            if (!draggedId || draggedId === task.id) return;

            const oldIndex = tasks.findIndex(t => t.id === draggedId);
            const newIndex = tasks.findIndex(t => t.id === task.id);

            const [movedTask] = tasks.splice(oldIndex, 1);
            tasks.splice(newIndex, 0, movedTask);

            saveToLocalStorage();
            renderTasks();
        });

        list.appendChild(div);
    });
}

// Complete / Undo
function toggleTask(id) {
    tasks = tasks.map(task =>
        task.id === id
            ? { ...task, completed: !task.completed }
            : task
    );

    saveToLocalStorage();
    renderTasks();
    updateStats();
}

// Edit task
function editTask(id) {
    const task = tasks.find(t => t.id === id);

    const newTitle = prompt("Edit task:", task.title);

    if (newTitle === null || !newTitle.trim()) return;

    task.title = newTitle.trim();

    const newCategory = prompt(
        "Category: Work, Personal, or Study",
        task.category
    );

    if (newCategory !== null) {
        const validCategories = ["Work", "Personal", "Study"];

        if (validCategories.includes(newCategory.trim())) {
            task.category = newCategory.trim();
        }
    }

    const newDate = prompt(
        "Due date (YYYY-MM-DD), or leave empty:",
        task.dueDate
    );

    if (newDate !== null) {
        if (newDate === "" || /^\d{4}-\d{2}-\d{2}$/.test(newDate)) {
            task.dueDate = newDate;
        }
    }

    saveToLocalStorage();
    renderTasks();
}

// Delete task
function deleteTask(id) {
    if (!confirm("Are you sure you want to delete this task?")) {
        return;
    }

    tasks = tasks.filter(task => task.id !== id);

    saveToLocalStorage();
    renderTasks();
    updateStats();
}

// Filter tasks
function setFilter(filter, button) {
    currentFilter = filter;

    document.querySelectorAll(".filter").forEach(btn =>
        btn.classList.remove("active")
    );

    button.classList.add("active");

    renderTasks();
}

// Update dashboard
function updateStats() {
    document.getElementById("totalTasks").textContent =
        tasks.length;

    document.getElementById("activeTasks").textContent =
        tasks.filter(t => !t.completed).length;

    document.getElementById("completedTasks").textContent =
        tasks.filter(t => t.completed).length;
}

// Initial load
loadFromLocalStorage();
updateStats();