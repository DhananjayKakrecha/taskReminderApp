// ================================
// TASK MANAGEMENT LOGIC
// ================================

// Protect page
// ================================
// TASK MANAGEMENT LOGIC (DJANGO ROUTES)
// ================================

// Protect page
(function protectPage() {
  if (!getAccessToken()) {
    window.location.href = "/login/";
  }
})();

let assignedNames = [];

// Render tags UI
function renderAssignedTags() {
  const container = document.getElementById("assignedToContainer");
  const input = document.getElementById("assignedToInput");
  const hidden = document.getElementById("assignedToHidden");

  // Remove old tags
  container.querySelectorAll(".tag").forEach(t => t.remove());

  // Add tags
  assignedNames.forEach((name, index) => {
    const tag = document.createElement("div");
    tag.className = "tag";
    tag.innerHTML = `${name} <span onclick="removeAssignedName(${index})">×</span>`;
    container.insertBefore(tag, input);
  });

  hidden.value = assignedNames.join(", ");
}

// Initialize input only once
function initAssignedToInput() {
  const input = document.getElementById("assignedToInput");

  if (input.dataset.initialized) return; // ✅ Prevent multiple listeners
  input.dataset.initialized = "true";

  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();

      const name = input.value.trim();
      if (name && !assignedNames.includes(name)) {
        assignedNames.push(name);
        renderAssignedTags();
      }

      input.value = "";
    }
  });
}

function removeAssignedName(index) {
  assignedNames.splice(index, 1);
  renderAssignedTags();
}


function removeAssignedName(index) {
  assignedNames.splice(index, 1);
  initAssignedToInput();
}


let allTasks = [];

// Load tasks
async function loadTasks(url = `${API_BASE}/tasks/`) {
  const list = document.getElementById("taskList");
  const empty = document.getElementById("taskEmpty");

  list.innerHTML = "";

  try {
    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${getAccessToken()}`,
      },
    });

    const response = await res.json();

    console.log("TASK API RESPONSE:", response); // ✅ debug

    if (!res.ok || !response.success) {
      console.error("API Error:", response);
      return;
    }

    const data = response.data; // ✅ FIX HERE

    allTasks = data;

    if (!Array.isArray(data) || data.length === 0) {
      empty.style.display = "block";
      return;
    }

    empty.style.display = "none";

    data.forEach(task => {
      list.appendChild(createTaskCard(task));
    });

  } catch (err) {
    console.error("Task load error", err);
  }
}


// ✅ Back to dashboard (Django route)
function goToDashboard() {
  window.location.href = "/dashboard/";
}

// Initial Load
loadTasks();

function formatTime(datetime) {
  if (!datetime) return "-";

  const d = new Date(datetime); // UTC from backend

  return d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata", // ✅ convert UTC → IST
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

  
  // Create Task Card (Mobile Friendly)
  function createTaskCard(task) {
    const card = document.createElement("div");
    card.className = "board-container mb-2";
  
    card.innerHTML = `
      <div class="d-flex justify-content-between">
        <h5>${task.title}</h5>
        <span class="badge bg-secondary">${task.status}</span>
      </div>
  
      <div class="small text-dim">Group: ${task.group || "-"}</div>
      <div class="small text-dim">Assigned To: ${task.assigned_to_names || "-"}</div>
      <div class="small text-dim">Deadline: ${formatTime(task.deadline) || "-"}</div>
  
      <div class="mt-2">
        <span class="badge bg-warning text-dark">${task.priority}</span>
      </div>
  
      <div class="mt-2 d-flex gap-2">
        <button class="btn btn-sm btn-airport" onclick="editTask(${task.id})">EDIT</button>
        <button class="btn btn-sm btn-success" onclick="completeTask(${task.id})">DONE</button>
        <button class="btn btn-sm btn-danger" onclick="deleteTask(${task.id})">DELETE</button>
      </div>
    `;
  
    return card;
  }
  
  // Open Modal
  function openTaskModal() {
    document.getElementById("taskModalTitle").innerText = "ADD TASK";
    document.getElementById("taskId").value = "";
    document.getElementById("taskTitle").value = "";
    document.getElementById("taskGroup").value = "";
    document.getElementById("taskDeadline").value = "";
    document.getElementById("taskPriority").value = "MEDIUM";
  
    assignedNames = [];
    renderAssignedTags(); // ✅ reset tags
  
    new bootstrap.Modal(document.getElementById("taskModal")).show();
    initAssignedToInput();
  }
  
  
  // Edit Task
  function editTask(id) {
    const task = allTasks.find(t => t.id === id);
  
    document.getElementById("taskModalTitle").innerText = "EDIT TASK";
    document.getElementById("taskId").value = task.id;
    document.getElementById("taskTitle").value = task.title;
    document.getElementById("taskGroup").value = task.group || "";
    if (task.deadline) {
      const d = new Date(task.deadline);
    
      const ist = new Date(d.toLocaleString("en-US", { timeZone: "Asia/Kolkata" }));
    
      const pad = n => n.toString().padStart(2, "0");
    
      const local = `${ist.getFullYear()}-${pad(ist.getMonth()+1)}-${pad(ist.getDate())}T${pad(ist.getHours())}:${pad(ist.getMinutes())}`;
    
      document.getElementById("taskDeadline").value = local;
    } else {
      document.getElementById("taskDeadline").value = "";
    }
    
    document.getElementById("taskPriority").value = task.priority;
  
    // ✅ Load assigned names correctly
    assignedNames = task.assigned_to_names
      ? task.assigned_to_names.split(",").map(n => n.trim()).filter(Boolean)
      : [];
  
    console.log("Assigned Names:", assignedNames);
  
    new bootstrap.Modal(document.getElementById("taskModal")).show();
  
    initAssignedToInput();
    renderAssignedTags(); // ✅ THIS WAS MISSING
  }
  
  
  
  // Save Task (Create/Update)
  async function saveTask() {
    const id = document.getElementById("taskId").value;
    const title = document.getElementById("taskTitle").value;
    const group = document.getElementById("taskGroup").value;
    const deadline = document.getElementById("taskDeadline").value;
    const priority = document.getElementById("taskPriority").value;
    const errorDiv = document.getElementById("taskError");
    const assigned_to_names = document.getElementById("assignedToHidden").value;
    errorDiv.innerText = "";
  
    let deadlineUTC = null;

    if (deadline) {
      const istDate = new Date(deadline);
      deadlineUTC = istDate.toISOString(); // convert IST → UTC
    }

    const payload = { title, group, deadline: deadlineUTC, priority,assigned_to_names };
  
    const url = id
      ? `${API_BASE}/tasks/${id}/`
      : `${API_BASE}/tasks/`;
  
    const method = id ? "PUT" : "POST";
  
    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getAccessToken()}`,
        },
        body: JSON.stringify(payload),
      });
  
      const data = await res.json();
  
      if (!res.ok) {
        errorDiv.innerText = data.message || "Error saving task";
        return;
      }
  
      bootstrap.Modal.getInstance(document.getElementById("taskModal")).hide();
      loadTasks();
  
    } catch (err) {
      errorDiv.innerText = "Server error";
    }
  }
  
  // Complete Task
  async function completeTask(id) {
    await fetch(`${API_BASE}/tasks/${id}/complete/`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${getAccessToken()}`,
      },
    });
  
    loadTasks();
  }
  
  // Delete Task
  async function deleteTask(id) {
    if (!confirm("Delete this task?")) return;
  
    await fetch(`${API_BASE}/tasks/${id}/`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${getAccessToken()}`,
      },
    });
  
    loadTasks();
  }
  
  // Filters
  function applyFilters() {
    const priority = document.getElementById("filterPriority").value;
    const group = document.getElementById("filterGroup").value;
    const deadline = document.getElementById("filterDeadline").value;
  
    let url = `${API_BASE}/tasks/filter/?`;
  
    if (priority) url += `priority=${priority}&`;
    if (group) url += `group=${group}&`;
    if (deadline) url += `deadline=${deadline}&`;
  
    loadTasks(url);
  }
  

  