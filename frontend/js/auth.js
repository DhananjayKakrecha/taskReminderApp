// ================================
// AUTHENTICATION LOGIC (DJANGO ROUTES)
// ================================

// Redirect if already logged in
(function checkAuth() {
  const token = getAccessToken();
  const page = window.location.pathname;

  if (token && (page === "/" || page.includes("/login") || page.includes("/signup"))) {
    window.location.href = "/dashboard/";
  }
})();

// LOGIN
// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {
  loginForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;
    const errorDiv = document.getElementById("loginError");

    errorDiv.innerText = "";

    try {
      const res = await fetch(`${API_BASE}/auth/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      console.log("LOGIN RESPONSE:", data); // ✅ DEBUG LINE

      if (!res.ok || !data.success || !data.data) {
        errorDiv.innerText = data.message || "Invalid credentials";
        return;
      }

      const access = data.data.access;
      const refresh = data.data.refresh;

      setTokens(access, refresh);

      // ✅ Redirect to Django dashboard route
      window.location.href = "/dashboard/";

    } catch (err) {
      errorDiv.innerText = "Server error. Try again.";
      console.error("Login error:", err);
    }
  });
}


// SIGNUP
const signupForm = document.getElementById("signupForm");

if (signupForm) {
  signupForm.addEventListener("submit", async function (e) {
    e.preventDefault();

    const username = document.getElementById("su_username").value;
    const email = document.getElementById("su_email").value;
    const phone_no = document.getElementById("su_phone").value;
    const password = document.getElementById("su_password").value;
    const errorDiv = document.getElementById("signupError");

    errorDiv.innerText = "";

    try {
      const res = await fetch(`${API_BASE}/auth/signup/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, phone_no, password }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        errorDiv.innerText = data.message || "Signup failed";
        return;
      }

      alert("Account created successfully. Please login.");

      // ✅ Redirect to Django login route
      window.location.href = "/login/";
    } catch (err) {
      errorDiv.innerText = "Server error. Try again.";
    }
  });
}

// LOGOUT (utility)
function logout() {
  clearTokens();
  window.location.href = "/login/";
}
