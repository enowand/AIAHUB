(function () {
  "use strict";

  const { safe, initialsFrom, whenAuthReady } = window.AIA_PORTAL;

  async function initTeacher(auth) {
    if (!document.getElementById("teacher-dashboard")) return;
    const client = auth?.client;
    const user = auth?.user;
    const name = user?.user_metadata?.full_name || user?.email || "Faculty Member";
    const email = user?.email || "faculty@school.org";

    document.getElementById("teacher-display-name").textContent = name;
    document.getElementById("teacher-meta-line").textContent = email + " · Teacher Account";
    document.getElementById("teacher-avatar").textContent = initialsFrom(name);

    let notices = JSON.parse(localStorage.getItem("aia-teacher-notices") || "null") || [
      { tag: "Academics & Sport", date: "Today", title: "Class & Matchday Balance", body: "Remind squad members to stay on top of coursework before away fixtures." }
    ];

    function renderNotices() {
      const listEl = document.getElementById("teacher-notices-list");
      const kpiEl = document.getElementById("teacher-kpi-notices");
      kpiEl.textContent = String(notices.length);
      listEl.innerHTML = notices.map((n) => (
        '<article class="teacher-notice">' +
        '<div style="display:flex;justify-content:space-between;font-size:0.78rem;opacity:0.75;margin-bottom:0.2rem;">' +
        '<strong>' + safe(n.tag) + '</strong><span>' + safe(n.date) + '</span></div>' +
        '<div><strong>' + safe(n.title) + '</strong></div>' +
        '<p style="margin:0.25rem 0 0;font-size:0.85rem;opacity:0.82;">' + safe(n.body) + '</p>' +
        '</article>'
      )).join("");
    }

    const regListEl = document.getElementById("teacher-registrations-list");
    const regKpiEl = document.getElementById("teacher-kpi-regs");
    if (client && user) {
      const { data } = await client.from("sport_registrations").select("*").order("created_at", { ascending: false }).limit(20);
      const rows = data || [];
      regKpiEl.textContent = String(rows.length);
      regListEl.innerHTML = rows.length
        ? rows.map((r) => (
          '<div class="teacher-row">' +
          '<div><strong>' + safe(r.full_name || r.email) + '</strong><div style="font-size:0.82rem;opacity:0.75;">' + safe(r.sport_name) + '</div></div>' +
          '<span class="status-pill ' + safe(r.status || "pending") + '">' + safe(r.status || "pending") + '</span>' +
          '</div>'
        )).join("")
        : '<div class="teacher-row"><div><strong>No registrations found</strong></div></div>';
    } else {
      regListEl.innerHTML = '<div class="teacher-row"><div><strong>Preview mode</strong><div style="font-size:0.82rem;opacity:0.75;">Sign in to load Supabase registrations.</div></div></div>';
    }

    const form = document.getElementById("teacher-notice-form");
    const fb = document.getElementById("teacher-notice-feedback");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      notices.unshift({
        title: form.title.value.trim(),
        tag: form.tag.value,
        body: form.body.value.trim(),
        date: "Just now"
      });
      localStorage.setItem("aia-teacher-notices", JSON.stringify(notices));
      form.reset();
      renderNotices();
      fb.textContent = "Notice saved.";
    });

    renderNotices();
  }

  whenAuthReady(initTeacher);
})();