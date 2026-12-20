(function () {
  "use strict";

  const PREVIEW_MODE = true;
  const config = window.AIA_SUPABASE_CONFIG || {};
  const ready = Boolean(window.supabase?.createClient && config.url && config.publishableKey);
  const client = ready ? window.supabase.createClient(config.url, config.publishableKey) : null;
  const ROLE_DASHBOARDS = {
    member: "student.html",
    student: "student.html",
    coach: "coach.html",
    club: "club.html",
    teacher: "teacher.html",
    admin: "admin-workspace.html"
  };

  function currentPage() {
    return (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
  }

  function normalizeRole(role) {
    const value = String(role || "member").trim().toLowerCase();
    if (value === "administrator") return "admin";
    if (value === "member" || value === "student" || value === "coach" ||
        value === "club" || value === "teacher" || value === "admin") return value;
    return "member";
  }

  function dashboardFor(role) {
    return ROLE_DASHBOARDS[normalizeRole(role)] || "student.html";
  }

  async function resolveUserAndRole() {
    if (!client) return { user: null, role: "member" };
    const sessionResult = await client.auth.getSession();
    const user = sessionResult.data?.session?.user || null;
    if (!user) return { user: null, role: "member" };

    let role = "member";
    try {
      const roleResult = await client.from("user_roles").select("role").eq("user_id", user.id).maybeSingle();
      if (!roleResult.error && roleResult.data?.role) role = roleResult.data.role;
    } catch (_) {}
    return { user: user, role: normalizeRole(role) };
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function accountDisplayName(user) {
    const metadata = user?.user_metadata || {};
    const username = String(metadata.username || "").trim();
    if (username) return username;
    const fullName = String(metadata.full_name || "").trim();
    if (fullName) return fullName;
    return String(user?.email || "").split("@")[0] || "Account";
  }

  function safeAvatarUrl(user) {
    let raw = String(user?.user_metadata?.avatar_url || user?.user_metadata?.picture || "").trim();
    if (!raw && user?.id) {
      try { raw = localStorage.getItem("aia-student-avatar:" + user.id) || ""; } catch (_) {}
    }
    if (/^data:image\/(?:jpeg|png|webp);base64,/i.test(raw)) return raw;
    if (!raw) return "";
    try {
      const url = new URL(raw, window.location.href);
      return url.protocol === "https:" || url.origin === window.location.origin ? url.href : "";
    } catch (_) {
      return "";
    }
  }

  function fillAccountAvatar(element, user) {
    if (!element) return;
    const url = safeAvatarUrl(user);
    element.replaceChildren();
    element.classList.toggle("has-photo", Boolean(url));
    if (url) {
      const image = document.createElement("img");
      image.src = url;
      image.alt = "";
      element.append(image);
    } else {
      element.textContent = accountDisplayName(user).trim().charAt(0).toUpperCase() || "A";
    }
  }

  function ensureDashboardLink(actions, role, menu) {
    let link = actions.querySelector(".dashboard-link");
    if (!link) {
      link = document.createElement("a");
      link.className = "dashboard-link";
      link.textContent = "Dashboard";
    }
    link.href = dashboardFor(role);
    actions.insertBefore(link, menu || null);
  }

  function updateNavbar(user, role) {
    const actions = document.querySelector(".account-actions");
    if (!actions || !user || actions.querySelector(".admin-logout")) return;

    const name = accountDisplayName(user);
    const existingMenu = actions.querySelector(".aia-account-menu");
    if (existingMenu) {
      ensureDashboardLink(actions, role, existingMenu);
      fillAccountAvatar(existingMenu.querySelector(".aia-account-avatar"), user);
      const nameEl = existingMenu.querySelector(".aia-account-name");
      if (nameEl) nameEl.textContent = name;
      const trigger = existingMenu.querySelector(".aia-account-trigger");
      if (trigger) trigger.setAttribute("aria-label", name + " account menu");
      return;
    }

    const loginLink = actions.querySelector(".login-link");
    const signupLink = actions.querySelector(".signup-link");
    if (!loginLink && !signupLink) return;

    loginLink?.remove();
    signupLink?.remove();

    const menu = document.createElement("div");
    menu.className = "aia-account-menu";
    const avatarUrl = safeAvatarUrl(user);
    const initials = name.trim().charAt(0).toUpperCase() || "A";
    menu.innerHTML =
      '<button class="aia-account-trigger" type="button" aria-expanded="false" aria-haspopup="true" aria-label="' + escapeHtml(name) + ' account menu">' +
        '<span class="aia-account-avatar' + (avatarUrl ? ' has-photo' : '') + '" aria-hidden="true">' +
          (avatarUrl ? '<img src="' + escapeHtml(avatarUrl) + '" alt="">' : escapeHtml(initials)) +
        '</span>' +
        '<span class="aia-account-name">' + escapeHtml(name) + '</span>' +
      '</button><div class="aia-account-popover" hidden>' +
        '<p class="aia-account-label">SIGNED IN AS</p><p class="aia-account-email">' + escapeHtml(user.email || "AIA Hub account") + '</p>' +
        '<a href="account.html">Account preferences</a>' +
        '<button class="aia-account-signout" type="button">Sign out</button>' +
      '</div>';
    actions.append(menu);
    ensureDashboardLink(actions, role, menu);

    const trigger = menu.querySelector(".aia-account-trigger");
    const popover = menu.querySelector(".aia-account-popover");
    trigger.addEventListener("click", function () {
      const open = trigger.getAttribute("aria-expanded") !== "true";
      trigger.setAttribute("aria-expanded", String(open));
      popover.hidden = !open;
    });
    document.addEventListener("click", function (event) {
      if (!menu.contains(event.target)) {
        popover.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        popover.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
        trigger.focus();
      }
    });
    menu.querySelector(".aia-account-signout").addEventListener("click", async function () {
      if (client) await client.auth.signOut();
      window.location.href = "home.html";
    });
  }
  function roleCanOpen(role, requiredRole) {
    const required = normalizeRole(requiredRole);
    if (role === required) return true;
    return role === "member" && required === "student";
  }

  async function enforceAccess() {
    const page = currentPage();
    const requiredRole = document.body?.dataset?.requireRole || "";
    const requiresAuth = document.body?.dataset?.requireAuth === "true";
    const isPublic = new Set(["", "index.html", "home.html", "login.html", "signup.html", "auth.html"]).has(page);
    const isRoleDashboard = new Set([
      "student.html", "student-sports.html", "student-schedule.html", "student-progress.html",
      "student-profile.html", "coach.html", "coach-profile.html", "club.html", "teacher.html",
      "admin.html", "admin-workspace.html", "admin-profile.html", "admin-content.html",
      "admin-media.html", "admin-announcements.html"
    ]).has(page);
    const isProtected = Boolean(requiresAuth || requiredRole || isRoleDashboard);
    const resolved = await resolveUserAndRole();
    const user = resolved.user;
    const role = resolved.role;

    window.AIA_AUTH = { client: client, user: user, role: role, dashboardFor: dashboardFor };
    document.dispatchEvent(new CustomEvent("aia:auth-ready", { detail: { user: user, role: role } }));

    if (user) {
      updateNavbar(user, role);
      if (requiredRole && !roleCanOpen(role, requiredRole)) {
        window.location.replace(dashboardFor(role));
      }
      return;
    }

    if (PREVIEW_MODE && !isProtected) return;
    if (!isPublic || isProtected) {
      const current = window.location.pathname.split("/").pop() + window.location.search + window.location.hash;
      window.location.replace("auth.html?mode=login&next=" + encodeURIComponent(current));
    }
  }

  document.addEventListener("aia:profile-updated", function (event) {
    const auth = window.AIA_AUTH || {};
    const updatedUser = event.detail?.user;
    if (!updatedUser) return;
    auth.user = updatedUser;
    window.AIA_AUTH = auth;
    updateNavbar(updatedUser, auth.role);
  });
  document.addEventListener("DOMContentLoaded", enforceAccess);
})();
