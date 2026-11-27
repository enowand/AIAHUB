(function () {
  "use strict";

  const { safe, initialsFrom, whenAuthReady } = window.AIA_PORTAL;
  const empty = (title, message) =>
    '<div class="admin-row"><div><strong>' + safe(title) + '</strong><div class="admin-muted">' + safe(message) + '</div></div></div>';
  const failure = (title, error) => empty(title, error?.message || "Check the Supabase connection and access policy.");

  async function initAdmin(auth) {
    const root = document.getElementById("admin-dashboard");
    if (!root) return;

    const client = auth?.client || window.AIA_AUTH?.client;
    const user = auth?.user || window.AIA_AUTH?.user;
    const name = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Administrator";

    document.getElementById("admin-display-name").textContent = name;
    document.getElementById("admin-meta-line").textContent = (user?.email || "") + " · Admin account";
    document.getElementById("admin-avatar").textContent = initialsFrom(name);

    const reqListEl = document.getElementById("admin-requests-list");
    const rolesListEl = document.getElementById("admin-roles-list");
    const regsListEl = document.getElementById("admin-registrations-list");
    const feedback = document.getElementById("admin-feedback");
    let actionMessage = "";

    async function reviewRequest(button, action) {
      const row = button.closest("[data-request-id]");
      const requestId = row?.dataset.requestId;
      const requestName = row?.dataset.requestName || "account";
      const role = row?.dataset.requestRole || "access";
      if (!requestId) {
        actionMessage = "This request could not be identified. Refresh the admin page and try again.";
        feedback.textContent = actionMessage;
        return;
      }

      row.querySelectorAll("[data-review]").forEach((control) => { control.disabled = true; });
      button.setAttribute("aria-busy", "true");
      const functionName = action === "approve" ? "approve_aia_access_request" : "reject_aia_access_request";
      try {
        const { error } = await client.rpc(functionName, { request_id: requestId });
        actionMessage = error
          ? "Could not " + action + " " + role + " request: " + error.message
          : action === "approve"
            ? "Approved " + role + " access for " + requestName + "."
            : "Rejected " + role + " access for " + requestName + ".";
      } catch (error) {
        actionMessage = "Could not " + action + " " + role + " request: " + (error?.message || "Please try again.");
      }
      await loadAdmin();
    }

    async function loadAdmin() {
      if (!client || !user) {
        reqListEl.innerHTML = empty("Admin data unavailable", "Sign in with an admin account to review requests.");
        rolesListEl.innerHTML = empty("Admin data unavailable", "Sign in with an admin account to view roles.");
        regsListEl.innerHTML = empty("Admin data unavailable", "Sign in with an admin account to view registrations.");
        feedback.textContent = "No signed-in admin session was found.";
        return;
      }

      const [reqRes, rolesRes, regsRes] = await Promise.all([
        client.from("access_requests").select("*").order("created_at", { ascending: false }),
        client.from("user_roles").select("user_id,role,club_id,created_at").order("created_at", { ascending: true }),
        client.from("sport_registrations").select("*", { count: "exact" }).order("created_at", { ascending: false }).limit(25)
      ]);
      const requests = reqRes.data || [];
      const roles = rolesRes.data || [];
      const registrations = regsRes.data || [];
      const userIds = Array.from(new Set(roles.map((row) => row.user_id).filter(Boolean)));
      const profileRes = userIds.length
        ? await client.from("profiles").select("user_id,full_name").in("user_id", userIds)
        : { data: [], error: null };
      const profiles = new Map((profileRes.data || []).map((profile) => [profile.user_id, profile.full_name]));
      const pendingCount = requests.filter((row) => String(row.status || "pending").toLowerCase() === "pending").length;

      document.getElementById("admin-kpi-requests").textContent = String(pendingCount);
      document.getElementById("admin-kpi-roles").textContent = rolesRes.error ? "—" : String(roles.length);
      document.getElementById("admin-kpi-regs").textContent = regsRes.error ? "—" : String(regsRes.count ?? registrations.length);

      reqListEl.innerHTML = reqRes.error
        ? failure("Could not load access requests", reqRes.error)
        : requests.length
          ? requests.map((request) => {
            const status = String(request.status || "pending").toLowerCase();
            const requestRole = request.requested_role || "access";
            const statusClass = status.replace(/[^a-z0-9_-]/g, "");
            const detail = requestRole === "club" && request.club_name
              ? "Club: " + safe(request.club_name)
              : safe(request.school_email || request.email || "");
            const controls = status === "pending"
              ? '<div class="admin-row-actions"><span class="admin-request-status pending">Pending</span><div class="admin-request-actions"><button type="button" class="portal-btn primary" data-review="approve">Approve</button><button type="button" class="portal-btn" data-review="reject">Decline</button></div></div>'
              : '<span class="admin-request-status ' + statusClass + '">' + safe(status) + '</span>';
            return '<article class="admin-row" data-request-id="' + safe(request.id) + '" data-request-name="' + safe(request.full_name || request.school_email || "account") + '" data-request-role="' + safe(requestRole) + '"><div class="admin-row-main"><strong>' + safe(request.full_name || "Account request") + '</strong><div class="admin-request-detail">' + detail + ' · Requested ' + safe(requestRole) + '</div></div>' + controls + '</article>';
          }).join("")
          : empty("No access requests", "New coach or club requests will appear here.");

      reqListEl.querySelectorAll("[data-review]").forEach((button) => button.addEventListener("click", () => {
        const row = button.closest("[data-request-id]");
        if (row) reviewRequest(button, button.dataset.review);
      }));

      rolesListEl.innerHTML = rolesRes.error
        ? failure("Could not load assigned roles", rolesRes.error)
        : roles.length
          ? roles.map((row) => {
            const displayName = profiles.get(row.user_id) || "Account";
            const shortId = String(row.user_id || "").slice(0, 8);
            const extra = row.club_id ? "Club ID · " + row.club_id : "Account ID · " + shortId + "…";
            return '<article class="admin-row"><div><strong>' + safe(displayName) + '</strong><div class="admin-request-detail">' + safe(extra) + '</div></div><span class="status-pill approved">' + safe(row.role) + '</span></article>';
          }).join("")
          : empty("No role rows", "The user_roles table has no accounts yet.");

      regsListEl.innerHTML = regsRes.error
        ? failure("Could not load student registrations", regsRes.error)
        : registrations.length
          ? registrations.map((registration) => {
            const status = String(registration.status || "pending").toLowerCase();
            return '<article class="admin-row"><div><strong>' + safe(registration.full_name || "Student") + '</strong><div class="admin-request-detail">' + safe(registration.sport_name || "Sport") + (registration.player_position ? " · " + safe(registration.player_position) : "") + '</div></div><span class="status-pill ' + safe(status) + '">' + safe(status) + '</span></article>';
          }).join("") + ((regsRes.count || 0) > registrations.length ? '<p class="admin-muted">Showing the 25 most recent of ' + safe(regsRes.count) + ' registrations.</p>' : "")
          : empty("No sport registrations", "Student requests will appear here after they join a sport.");

      const loadErrors = [
        reqRes.error && "Access requests: " + reqRes.error.message,
        rolesRes.error && "Assigned roles: " + rolesRes.error.message,
        profileRes.error && "Profile names: " + profileRes.error.message,
        regsRes.error && "Sports registrations: " + regsRes.error.message,
      ].filter(Boolean);
      feedback.textContent = actionMessage || loadErrors.join(" · ");
    }

    await loadAdmin();
  }

  whenAuthReady(initAdmin);
})();