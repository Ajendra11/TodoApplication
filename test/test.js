document.addEventListener("DOMContentLoaded", () => {
  const addTaskBtn = document.querySelector(".addTask");
  const closePopup = document.getElementById("close");
  const cancelPopup = document.querySelector(".cancel");

  const popup = document.querySelector(".popup");

  const popupFunction = () => {
    const displayValue = window.getComputedStyle(popup).display;

    if (displayValue === "none") {
      popup.style.display = "flex";
    } else {
      popup.style.display = "none";
    }
  };

  const closePopupFunction = () => {
    popup.style.display = "none";
  };

  addTaskBtn.addEventListener("click", popupFunction);
  closePopup.addEventListener("click", closePopupFunction);
  cancelPopup.addEventListener("click", closePopupFunction);
});

// ===============================
// Todo App Script (test.js)
// ===============================

let todos = [];
let currentEditingId = null;

// Add Todo Event Listener
document.querySelector(".confirm").addEventListener("click", async () => {
  const title = document.querySelector(".titleName").value;
  const desc = document.querySelector(".descriptionName").value;
  const mode = getSelectedMode();
  const priority = getSelectedPriority();

  if (!title.trim()) {
    alert("Please enter a Title");
    return;
  }

  await saveTodo({
    title,
    desc,
    mode,
    priority,
  });

  closePopup();
});

// Cancel Button
document.querySelector(".cancel").addEventListener("click", () => {
  closePopup();
});

// ===============================
// CRUD OPERATIONS
// ===============================

async function saveTodo(todo) {
  try {
    if (currentEditingId) {
      await fetch(`/pages/${currentEditingId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(todo),
      });
      currentEditingId = null;
    } else {
      await fetch("/pages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(todo),
      });
    }

    clearForm();
    await loadTodos();
  } catch (error) {
    console.error("Error saving todo:", error);
  }
}

async function loadTodos() {
  try {
    const res = await fetch("/pages");
    todos = await res.json();
    renderTodos();
  } catch (error) {
    console.error("Error loading todos:", error);
  }
}

function renderTodos() {
  const todoContainers = document.querySelectorAll(".todoCollection");
  todoContainers.forEach((container) => (container.innerHTML = "")); // clear

  todos.forEach((todo, index) => {
    const todoItem = document.createElement("div");
    todoItem.classList.add("todoTaskList");

    todoItem.innerHTML = `
      <div class="status"></div>
      <div class="todoList">
        <div class="serialNumber">${index + 1}.</div>
        <div class="taskName">${todo.title}</div>
        <div class="days">${todo.deadline || "N/A"}</div>
        <div class="modeIcon">
          <img src="Images/${getModeIcon(todo.mode)}" alt="${todo.mode}" />
        </div>
        <div class="priorityIcon">
          <div class="${getPriorityClass(todo.priority)}"></div>
        </div>
        <div class="actionIcon">
          <div class="actionIcon1" onclick="editTodo('${todo._id}')">
            <img src="Images/edit.svg" alt="Edit" />
          </div>
          <div class="actionIcon2" onclick="deleteTodo('${todo._id}')">
            <img src="Images/delete.svg" alt="Delete" />
          </div>
        </div>
      </div>
    `;

    // Append to the first section by default (Work Todos)
    document.querySelector(".workTodos .todoCollection").appendChild(todoItem);
  });
}

function editTodo(id) {
  const todo = todos.find((t) => t._id === id);
  if (!todo) return;

  document.querySelector(".titleName").value = todo.title;
  document.querySelector(".descriptionName").value = todo.desc;
  selectMode(todo.mode);
  selectPriority(todo.priority);

  currentEditingId = id;
  openPopup();
}

async function deleteTodo(id) {
  try {
    await fetch(`/api/todos/${id}`, { method: "DELETE" });
    await loadTodos();
  } catch (error) {
    console.error("Error deleting todo:", error);
  }
}

// ===============================
// HELPERS
// ===============================

function clearForm() {
  document.querySelector(".titleName").value = "";
  document.querySelector(".descriptionName").value = "";
  currentEditingId = null;
}

function getSelectedMode() {
  if (document.querySelector(".work.selected")) return "Work";
  if (document.querySelector(".education.selected")) return "Education";
  if (document.querySelector(".fitness.selected")) return "Fitness";
  if (document.querySelector(".others.selected")) return "Others";
  return "Others";
}

function getSelectedPriority() {
  if (document.querySelector(".low.selected")) return "Low";
  if (document.querySelector(".medium.selected")) return "Medium";
  if (document.querySelector(".high.selected")) return "High";
  return "Low";
}

function selectMode(mode) {
  document
    .querySelectorAll(".mode > div")
    .forEach((el) => el.classList.remove("selected"));
  if (mode.toLowerCase() === "work")
    document.querySelector(".work").classList.add("selected");
  if (mode.toLowerCase() === "education")
    document.querySelector(".education").classList.add("selected");
  if (mode.toLowerCase() === "fitness")
    document.querySelector(".fitness").classList.add("selected");
  if (mode.toLowerCase() === "others")
    document.querySelector(".others").classList.add("selected");
}

function selectPriority(priority) {
  document
    .querySelectorAll(".priority > div")
    .forEach((el) => el.classList.remove("selected"));
  if (priority.toLowerCase() === "low")
    document.querySelector(".low").classList.add("selected");
  if (priority.toLowerCase() === "medium")
    document.querySelector(".medium").classList.add("selected");
  if (priority.toLowerCase() === "high")
    document.querySelector(".high").classList.add("selected");
}

function getModeIcon(mode) {
  switch (mode) {
    case "Work":
      return "work.svg";
    case "Education":
      return "education.svg";
    case "Fitness":
      return "fitness.svg";
    default:
      return "personal.svg";
  }
}

function getPriorityClass(priority) {
  switch (priority) {
    case "Low":
      return "lowPriority";
    case "Medium":
      return "mediumPriority";
    case "High":
      return "highPriority";
    default:
      return "lowPriority";
  }
}

// ===============================
// POPUP HANDLING
// ===============================

document.querySelector(".addTask").addEventListener("click", openPopup);

function openPopup() {
  document.querySelector(".popup").style.display = "flex";
}

function closePopup() {
  document.querySelector(".popup").style.display = "none";
  clearForm();
}

// ===============================
// Load Todos on Page Load
// ===============================
loadTodos();
