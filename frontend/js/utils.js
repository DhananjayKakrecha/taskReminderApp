// ================================
// UTILITY FUNCTIONS
// ================================

// Show loading skeleton
function showSkeleton(board, rows = 6) {
    board.innerHTML = "";
    for (let i = 0; i < rows; i++) {
      const div = document.createElement("div");
      div.className = "task-row";
      div.innerHTML = `
        <div class="skeleton"></div>
        <div class="skeleton"></div>
        <div class="skeleton"></div>
        <div class="skeleton"></div>
        <div class="skeleton"></div>
        <div class="skeleton"></div>
      `;
      board.appendChild(div);
    }
  }

  function createTaskRow(task) {
    const row = document.createElement("div");
  
    // ✅ Priority row background class
    let rowClass = "task-row";
    if (task.priority === "LOW") rowClass += " row-low";
    if (task.priority === "MEDIUM") rowClass += " row-medium";
    if (task.priority === "HIGH") rowClass += " row-high";
    if (task.priority === "CRITICAL") rowClass += " row-critical";
  
    row.className = rowClass;
  
    let priorityClass = "priority-medium";
    if (task.priority === "LOW") priorityClass = "priority-low";
    if (task.priority === "HIGH") priorityClass = "priority-high";
    if (task.priority === "CRITICAL") priorityClass = "priority-critical";
  
    let deadlineClass = "";
    if (task.deadline) {
      const deadline = new Date(task.deadline);
      const now = new Date();
      const diffMinutes = (deadline - now) / (1000 * 60);
  
      if (diffMinutes < 0) deadlineClass = "deadline-overdue";
      else if (diffMinutes < 60) deadlineClass = "deadline-soon";
    }
  
    const statusClass =
      task.status === "COMPLETED" ? "status-completed" : "status-pending";
  
    row.innerHTML = `
      <div class="task-title">${task.title}</div>
      <div>${task.group || "-"}</div>
      <div>${task.assigned_to_names || "-"}</div>
      <div class="${deadlineClass}">
        ${task.deadline ? formatTime(task.deadline) : "-"}
      </div>
      <div class="${priorityClass}">
        ${task.priority}
      </div>
      <div class="${statusClass}">
        ${task.status}
      </div>
    `;
  
    return row;
  }
  
  
  // Smooth update (diff-based rendering)
  function updateBoard(board, newTasks) {
    board.innerHTML = "";
  
    if (!Array.isArray(newTasks)) return;
  
    newTasks.forEach(task => board.appendChild(createTaskRow(task)));
  }
  
  