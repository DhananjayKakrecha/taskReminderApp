// ================================
// DASHBOARD ENGINE (CLEAN VERSION)
// ================================

// Auth guard
(function () {
  if (!getAccessToken()) {
    window.location.href = "/login/";
  }
})();

// ================================
// GLOBAL STATE
// ================================
let currentPage = 1;
let totalPages = 1;
let pageSize = 2;

let sortBy = "created_at";
let sortOrder = "desc";

let tvMode = false;
let autoRotateInterval = null;
const ROTATE_SECONDS = 10;

// ================================
// TIME FORMAT (IST)
// ================================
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


// ================================
// LOAD TASKS (PAGINATED)
// ================================
async function loadTasks() {
  const board = document.getElementById("taskBoard");
  const emptyState = document.getElementById("emptyState");

  showSkeleton(board);

  pageSize = document.getElementById("pageSizeInput").value || 10;

  try {
    const res = await fetch(
      `${API_BASE}/tasks/dashboard/?page=${currentPage}&page_size=${pageSize}&sort_by=${sortBy}&order=${sortOrder}`,
      {
        headers: {
          Authorization: `Bearer ${getAccessToken()}`,
        },
      }
    );

    const response = await res.json();

    if (!res.ok || !response.success) {
      board.innerHTML = "<div class='text-danger'>Failed to load tasks</div>";
      return;
    }

    const tasks = response.data;
    const pagination = response.pagination;

    totalPages = pagination.total_pages;
    updatePaginationUI(pagination);

    if (!Array.isArray(tasks) || tasks.length === 0) {
      emptyState.style.display = "block";
      board.innerHTML = "";
      return;
    }

    emptyState.style.display = "none";

    updateBoard(board, tasks);
    checkCriticalTasks(tasks);

  } catch (err) {
    console.error("Dashboard error:", err);
    board.innerHTML = "<div class='text-danger'>Server error</div>";
  }
}

// ================================
// PAGINATION UI
// ================================
function updatePaginationUI(pagination) {
  document.getElementById("pageInfo").innerText =
    `Page ${pagination.current_page} of ${pagination.total_pages}`;
}

function prevPage() {
  if (currentPage > 1) {
    currentPage--;
    loadTasks();
  }
}

function nextPage() {
  if (currentPage < totalPages) {
    currentPage++;
    loadTasks();
  }
}

document.getElementById("pageSizeInput").addEventListener("change", () => {
  currentPage = 1;
  loadTasks();
});

// ================================
// CRITICAL TASK EFFECT
// ================================
function checkCriticalTasks(tasks) {
  const critical = tasks.filter(
    t => t.priority === "CRITICAL" && t.status === "PENDING"
  );

  if (critical.length > 0) {
    document.title = "⚠ CRITICAL TASK!";
    flashScreen();
  } else {
    document.title = "Task Board";
  }
}

function flashScreen() {
  document.body.style.background = "#200000";
  setTimeout(() => (document.body.style.background = ""), 300);
}

// ================================
// FULLSCREEN MODE
// ================================
function toggleFullscreen() {
  const elem = document.documentElement;

  if (!document.fullscreenElement) {
    elem.requestFullscreen().catch(() => {});
  } else {
    document.exitFullscreen();
  }
}

// ================================
// TV MODE (AIRPORT MODE)
// ================================
function startAutoRotate() {
  stopAutoRotate();
  autoRotateInterval = setInterval(() => {
    if (currentPage < totalPages) currentPage++;
    else currentPage = 1;
    loadTasks();
  }, ROTATE_SECONDS * 1000);
}

function stopAutoRotate() {
  if (autoRotateInterval) clearInterval(autoRotateInterval);
}

function toggleTVMode() {
  tvMode = !tvMode;
  document.body.classList.toggle("tv-mode", tvMode);

  if (tvMode) {
    startAutoRotate();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  } else {
    stopAutoRotate();
    if (document.fullscreenElement) document.exitFullscreen();
  }
}

// ================================
// SORTING
// ================================
document.getElementById("sortBySelect").addEventListener("change", function () {
  sortBy = this.value;
  currentPage = 1;
  loadTasks();
});

document.getElementById("sortOrderSelect").addEventListener("change", function () {
  sortOrder = this.value;
  currentPage = 1;
  loadTasks();
});

// ================================
// KEYBOARD SHORTCUTS
// ================================
document.addEventListener("keydown", e => {
  if (e.key === "f" || e.key === "F") toggleFullscreen();
  if (e.key === "t" || e.key === "T") toggleTVMode();
});

// ================================
// NAVIGATION
// ================================
function goToTasks() {
  window.location.href = "/tasks/";
}

// ================================
// INIT
// ================================
loadTasks();
