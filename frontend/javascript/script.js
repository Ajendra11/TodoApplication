let todos = [];
let currentEditingId = null;

document.addEventListener("DOMContentLoaded", () => {
  const addTaskBtn = document.getElementById("add-task-btn");
  const popup = document.querySelector(".popup");
  const cancelBtn = document.getElementById("cancel");
  const confirmBtn = document.getElementById("confirm");

  // Open popup
  addTaskBtn.addEventListener("click", () => {
    popup.style.display = "flex";
    currentEditingId = null;
    clearForm();
  });

  // Close popup
  cancelBtn.addEventListener("click", closePopup);
  popup.addEventListener("click", (e) => {
    if (e.target === popup) closePopup();
  });

  function closePopup() {
    popup.style.display = "none";
    clearForm();
  }

  // Mode selection
  document.querySelectorAll(".mode > div").forEach((div) => {
    div.addEventListener("click", () => {
      document.querySelectorAll(".mode > div").forEach((el) =>
        el.classList.remove("selected")
      );
      div.classList.add("selected");
    });
  });

  // Priority selection
  document.querySelectorAll(".priority > div").forEach((div) => {
    div.addEventListener("click", () => {
      document.querySelectorAll(".priority > div").forEach((el) =>
        el.classList.remove("selected")
      );
      div.classList.add("selected");
    });
  });

  // Confirm button (Add/Edit)
  confirmBtn.addEventListener("click", async () => {
    const title = document.querySelector(".titleName").value.trim();
    const description = document.querySelector(".descriptionName").value.trim();
    const deadline = document.querySelector(".deadlineInput").value;
    const mode =
      document.querySelector(".mode > div.selected")?.textContent
        .trim()
        .toLowerCase() || "others";
    const priority =
      document.querySelector(".priority > div.selected")?.textContent
        .trim()
        .toLowerCase() || "low";
    const status = "pending";

    if (!title || !description) {
      alert("Please enter both Title and Description.");
      return;
    }

    await saveTodo({ title, description, deadline, mode, priority, status });
    closePopup();
  });

  // Load todos from backend
  async function loadTodos() {
    try {
      const res = await fetch("/api/todos");
      const data = await res.json();
      if (data.success) {
        todos = data.data || [];
        renderTodos();
        updateStats();
      }
    } catch (error) {
      console.error("Error loading todos:", error);
    }
  }

  // Save Todo (POST for new, PUT for update)
  async function saveTodo(todo) {
    try {
      if (currentEditingId) {
        // Update existing
        await fetch(`/api/todos/${currentEditingId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(todo),
        });
        currentEditingId = null;
      } else {
        // Create new
        await fetch("/api/todos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(todo),
        });
      }
      await loadTodos();
    } catch (error) {
      console.error("Error saving todo:", error);
    }
  }

  // Delete Todo
  window.deleteTodo = async function (id) {
    if (!confirm("Are you sure you want to delete this task?")) return;
    try {
      await fetch(`/api/todos/${id}`, { method: "DELETE" });
      await loadTodos();
    } catch (error) {
      console.error("Error deleting todo:", error);
    }
  };

  // Edit Todo
  window.editTodo = function (id) {
    const todo = todos.find((t) => t._id === id);
    if (!todo) return;

    document.querySelector(".titleName").value = todo.title;
    document.querySelector(".descriptionName").value = todo.description;
    document.querySelector(".deadlineInput").value = todo.deadline
      ? new Date(todo.deadline).toISOString().split("T")[0]
      : "";

    selectMode(todo.mode);
    selectPriority(todo.priority);

    currentEditingId = id;
    popup.style.display = "flex";
  };

  // Toggle status
  window.toggleStatus = async function (id) {
    const todo = todos.find((t) => t._id === id);
    if (!todo) return;
    const newStatus = todo.status === "completed" ? "pending" : "completed";

    try {
      await fetch(`/api/todos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      await loadTodos();
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  // Render todos
  function renderTodos() {
    const container = document.getElementById("task-list");
    container.innerHTML = "";

    todos.forEach((todo) => {
      const div = document.createElement("div");
      div.classList.add("task-item");

      div.innerHTML = `
        <div class="task-checkbox ${todo.status === "completed" ? "checked" : ""}" onclick="toggleStatus('${todo._id}')"></div>
        <div class="task-content">
          <div class="task-title ${todo.status === "completed" ? "completed" : ""}">${todo.title}</div>
          <div class="task-meta">
            <span class="task-category">${todo.mode}</span>
            <span class="task-due-date">${todo.deadline ? `Due: ${new Date(todo.deadline).toLocaleDateString()}` : "No deadline"}</span>
            <span class="task-priority ${todo.priority}">${todo.priority}</span>
          </div>
        </div>
        <div class="task-actions">
          <button onclick="editTodo('${todo._id}')">Edit</button>
          <button onclick="deleteTodo('${todo._id}')">Delete</button>
        </div>
      `;
      container.appendChild(div);
    });
  }

  function clearForm() {
    document.querySelector(".titleName").value = "";
    document.querySelector(".descriptionName").value = "";
    document.querySelector(".deadlineInput").value = "";
    document.querySelectorAll(".mode > div").forEach((el) =>
      el.classList.remove("selected")
    );
    document.querySelectorAll(".priority > div").forEach((el) =>
      el.classList.remove("selected")
    );
  }

  function selectMode(mode) {
    document.querySelectorAll(".mode > div").forEach((el) =>
      el.classList.remove("selected")
    );
    const selected = document.querySelector(`.mode .${mode.toLowerCase()}`);
    if (selected) selected.classList.add("selected");
  }

  function selectPriority(priority) {
    document.querySelectorAll(".priority > div").forEach((el) =>
      el.classList.remove("selected")
    );
    const selected = document.querySelector(`.priority .${priority.toLowerCase()}`);
    if (selected) selected.classList.add("selected");
  }

  // Update stats
  function updateStats() {
    const total = todos.length;
    const completed = todos.filter((t) => t.status === "completed").length;
    const pending = total - completed;

    document.getElementById("total-tasks").textContent = total;
    document.getElementById("completed-tasks").textContent = completed;
    document.getElementById("pending-tasks").textContent = pending;

    const percent = total ? Math.round((completed / total) * 100) : 0;
    document.getElementById("progress-fill").style.width = `${percent}%`;
    document.getElementById("progress-percentage").textContent = `${percent}% of tasks completed`;
    document.getElementById("progress-count").textContent = `${completed}/${total}`;
  }

  // Initial load
  loadTodos();
});
