(function () {
  "use strict";

  const { safe, initialsFrom, whenAuthReady } = window.AIA_PORTAL;
  const SPORTS = [
    ["football", "Football"], ["basketball", "Basketball"], ["netball", "Netball"],
    ["volleyball", "Volleyball"], ["swimming", "Swimming"], ["table-tennis", "Table Tennis"],
    ["chess", "Chess"]
  ];
  const METRICS = {
    football: ["Goals", "Assists", "Appearances", "Clean sheets"],
    basketball: ["Points", "Rebounds", "Assists", "Appearances"],
    netball: ["Goals", "Goal assists", "Interceptions", "Appearances"],
    volleyball: ["Points", "Aces", "Blocks", "Matches won"],
    swimming: ["Gold medals", "Personal best (seconds)", "Events entered", "Meets attended"],
    "table-tennis": ["Matches won", "Sets won", "Points", "Tournaments played"],
    chess: ["Games won", "Rating", "Tournaments played", "Draws"],
  };
  const SCORING_METRICS = { football:"Goals", basketball:"Points", netball:"Goals", volleyball:"Points", swimming:"Gold medals", "table-tennis":"Matches won", chess:"Games won" };
  const KEYS = { attendance: "aia-coach-attendance", stats: "aia-coach-player-stats", announcements: "aia-coach-announcements", sessions: "aia-coach-sessions" };
  const PUBLIC_SPORTS_KEY = "aia-coach-public-sports";
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key) || "[]"); } catch (_) { return []; } };
  const save = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const optionList = (items, selected) => items.map((item) => '<option value="' + safe(item[0]) + '"' + (item[0] === selected ? " selected" : "") + '>' + safe(item[1]) + "</option>").join("");
  const empty = (title, text) => '<div class="coach-empty"><span aria-hidden="true">✦</span><div><strong>' + safe(title) + '</strong><p>' + safe(text) + "</p></div></div>";
  const dateLabel = (date) => date ? new Date(date + "T12:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "Date not set";
  function uniqueSportRegistrations(rows) {
    const selected = new Map();
    const priority = (status) => {
      const value = String(status || "pending").toLowerCase();
      return value === "approved" ? 3 : value === "pending" ? 2 : 1;
    };
    (rows || []).forEach((row, index) => {
      const owner = String(row.user_id || row.email || "").trim().toLowerCase();
      const sport = String(row.sport_id || "").trim().toLowerCase();
      const key = owner && sport ? owner + "|" + sport : "row|" + String(row.id || index);
      const previous = selected.get(key);
      // Keep one queue/roster entry per student and sport, preferring approved or pending.
      if (!previous || priority(row.status) > priority(previous.status)) selected.set(key, row);
    });
    return Array.from(selected.values());
  }


  async function initCoach(auth) {
    const root = document.getElementById("coach-dashboard");
    if (!root) return;
    const client = auth?.client || window.AIA_AUTH?.client, user = auth?.user || window.AIA_AUTH?.user;
    const displayName = user?.user_metadata?.full_name || user?.email?.split("@")[0] || "Coach";
    document.getElementById("coach-display-name").textContent = displayName;
    document.getElementById("coach-meta-line").textContent = user?.email ? user.email + " · Coach account" : "Your squads, activity and updates in one place.";
    const now = new Date();
    document.getElementById("coach-today").textContent = now.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });

    const view = new URLSearchParams(location.search).get("view") || "overview";
    const activeView = ["overview", "requests", "attendance", "stats", "announcements", "sessions", "roster"].includes(view) ? view : "overview";
    document.querySelectorAll("[data-view-panel]").forEach((panel) => { panel.hidden = panel.dataset.viewPanel !== activeView; });
    document.querySelectorAll("[data-coach-view]").forEach((link) => {
      const active = link.dataset.coachView === activeView;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });

    let registrations = [], studentProfiles = [], requestLoadError = null, profileLoadError = null;
    if (client && user) {
      const { data, error } = await client.from("sport_registrations").select("*").order("created_at", { ascending: false });
      if (!error) registrations = uniqueSportRegistrations(data || []);
      else {
        requestLoadError = error;
        document.getElementById("coach-action-feedback").textContent = "Could not load student requests. If coach-records-schema.sql is already installed, check the sport_registrations table access policy. " + error.message;
      }
      const studentIds = Array.from(new Set(registrations.map((row) => row.user_id).filter(Boolean)));
      if (studentIds.length) {
        const profiles = await client.from("student_profiles").select("*").in("user_id", studentIds);
        if (!profiles.error) studentProfiles = profiles.data || [];
        else profileLoadError = profiles.error;
      }
    }
    const studentProfileFor = (studentId) => studentProfiles.find((profile) => profile.user_id === studentId) || {};
    const pending =() => registrations.filter((r) => String(r.status || "pending").toLowerCase() === "pending");
    const approved = (sportId) => registrations.filter((r) => String(r.status).toLowerCase() === "approved" && (!sportId || r.sport_id === sportId));
    const notificationTrigger = document.getElementById("coach-notification-trigger");
    const notificationWrap = document.getElementById("coach-notification-wrap");
    const notificationPopover = document.getElementById("coach-notification-popover");
    const notificationCount = document.getElementById("coach-notification-count");
    const notificationSummary = document.getElementById("coach-notification-summary");
    const notificationList = document.getElementById("coach-notification-list");
    function renderCoachNotifications() {
      const items = pending();
      if (notificationCount) {
        notificationCount.textContent = items.length > 99 ? "99+" : String(items.length);
        notificationCount.hidden = items.length === 0;
      }
      if (notificationTrigger) notificationTrigger.setAttribute("aria-label", items.length ? "Notifications: " + items.length + " join " + (items.length === 1 ? "request" : "requests") + " waiting" : "Notifications: no join requests waiting");
      if (notificationSummary) notificationSummary.textContent = items.length ? items.length + " waiting" : "All caught up";
      if (!notificationList) return;
      if (requestLoadError) {
        notificationList.innerHTML = '<p class="coach-notification-empty">Join requests could not be loaded. Check the dashboard sync message.</p>';
      } else if (!items.length) {
        notificationList.innerHTML = '<p class="coach-notification-empty">No new student requests. You’re all caught up.</p>';
      } else {
        notificationList.innerHTML = items.slice(0, 5).map((request) => {
          const name = studentProfileFor(request.user_id).full_name || request.full_name || request.email || "Student";
          const sportName = request.sport_name || SPORTS.find((sport) => sport[0] === request.sport_id)?.[1] || "Sport";
          return '<a class="coach-notification-item" href="coach.html?view=requests" aria-label="Review ' + safe(name) + '\'s join request for ' + safe(sportName) + '"><span class="coach-notification-dot" aria-hidden="true"></span><span><strong>' + safe(name) + '</strong><small>Wants to join ' + safe(sportName) + '</small></span><span class="coach-notification-arrow" aria-hidden="true">↗</span></a>';
        }).join("") + (items.length > 5 ? '<p class="coach-notification-more">+' + (items.length - 5) + ' more request' + (items.length - 5 === 1 ? '' : 's') + '</p>' : "");
      }
    }
    if (notificationTrigger && notificationPopover) {
      notificationTrigger.addEventListener("click", () => {
        const open = notificationTrigger.getAttribute("aria-expanded") !== "true";
        notificationTrigger.setAttribute("aria-expanded", String(open));
        notificationPopover.hidden = !open;
        if (open) notificationPopover.querySelector("a")?.focus({ preventScroll:true });
      });
      document.addEventListener("click", (event) => {
        if (notificationWrap && !notificationWrap.contains(event.target)) {
          notificationPopover.hidden = true;
          notificationTrigger.setAttribute("aria-expanded", "false");
        }
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && !notificationPopover.hidden) {
          notificationPopover.hidden = true;
          notificationTrigger.setAttribute("aria-expanded", "false");
          notificationTrigger.focus();
        }
      });
    }
    renderCoachNotifications();
    const attendance = read(KEYS.attendance), stats = read(KEYS.stats), announcements = read(KEYS.announcements), sessions = read(KEYS.sessions);
    const publicSportData = Object.create(null);
    const sportsContent = window.AIA_SPORTS || [];
    SPORTS.forEach(([sportId]) => {
      const sport = sportsContent.find((entry) => entry.id === sportId);
      const roster = sport?.teams?.find((team) => team.isNamedRoster)?.players || [];
      publicSportData[sportId] = {
        players: roster.map((player) => ({ name:String(player.name || ""), number:String(player.number ?? ""), position:String(player.position || ""), registration_id:String(player.registration_id || "") })),
        stats: (sport?.stats || []).map((row) => [String(row[0] || ""), String(row[1] || ""), String(row[2] || "Leader"), String(row[3] || "")])
      };
    });
    try {
      const cachedPublicData = JSON.parse(localStorage.getItem(PUBLIC_SPORTS_KEY) || "{}");
      SPORTS.forEach(([sportId]) => {
        const cached = cachedPublicData[sportId];
        if (!cached) return;
        if (Array.isArray(cached.players)) publicSportData[sportId].players = cached.players.map((player) => ({ name:String(player.name || ""), number:String(player.number ?? ""), position:String(player.position || ""), registration_id:String(player.registration_id || "") }));
        if (Array.isArray(cached.stats)) publicSportData[sportId].stats = cached.stats.map((row) => [String(row[0] || ""), String(row[1] || ""), String(row[2] || "Leader"), String(row[3] || "")]);
      });
    } catch (_) {}
    const savePublicData = () => localStorage.setItem(PUBLIC_SPORTS_KEY, JSON.stringify(publicSportData));
    const syncNote = document.getElementById("coach-sync-note");
    let cloudRecordsReady = false, sharedRecordFailures = [];
    if (client && user) {
      const [att, stat, notice, session, publicRows] = await Promise.all([
        client.from("coach_attendance").select("*").order("session_date", { ascending: false }).limit(100),
        client.from("coach_player_stats").select("*").order("recorded_on", { ascending: false }).limit(100),
        client.from("coach_announcements").select("*").order("publish_date", { ascending: false }).limit(100),
        client.from("coach_sessions").select("*").order("session_date", { ascending: true }).limit(100),
        client.from("coach_public_sports").select("*").order("sport_id", { ascending: true })
      ]);
      sharedRecordFailures = [["Attendance", att], ["Player stats", stat], ["Announcements", notice], ["Sessions", session], ["Public sport records", publicRows]].filter((item) => item[1].error).map((item) => [item[0], item[1].error]);
      cloudRecordsReady = sharedRecordFailures.length === 0;
      if (!publicRows.error) {
        (publicRows.data || []).forEach((row) => {
          if (!publicSportData[row.sport_id]) return;
          publicSportData[row.sport_id] = {
            players: Array.isArray(row.players) ? row.players.map((player) => ({ name:String(player.name || ""), number:String(player.number ?? ""), position:String(player.position || ""), registration_id:String(player.registration_id || "") })) : publicSportData[row.sport_id].players,
            stats: Array.isArray(row.stats) ? row.stats.map((value) => [String(value[0] || ""), String(value[1] || ""), String(value[2] || "Leader"), String(value[3] || "")]) : publicSportData[row.sport_id].stats
          };
        });
        savePublicData();
      }
      if (cloudRecordsReady) {
        attendance.splice(0, attendance.length, ...(att.data || []).map((r) => ({ id:r.id, sportId:r.sport_id, sportName:r.sport_name, date:r.session_date, session:r.session_note, studentId:r.student_user_id, playerKey:r.player_key || (r.student_user_id ? "user:" + r.student_user_id : ""), player:r.student_name || "Player", status:r.status, createdAt:r.created_at })));
        stats.splice(0, stats.length, ...(stat.data || []).map((r) => ({ id:r.id, sportId:r.sport_id, sportName:r.sport_name, studentId:r.student_user_id, player:r.player_name, metric:r.metric, value:r.value, note:r.note, date:r.recorded_on, createdAt:r.created_at })));
        announcements.splice(0, announcements.length, ...(notice.data || []).map((r) => ({ id:r.id, audience:r.audience, sportName:r.sport_name, title:r.title, body:r.body, date:r.publish_date, createdAt:r.created_at })));
        sessions.splice(0, sessions.length, ...(session.data || []).map((r) => ({ id:r.id, sportId:r.sport_id, sport:r.sport_name, date:r.session_date, time:r.start_time, focus:r.focus, notes:r.notes, createdAt:r.created_at })));
        save(KEYS.attendance, attendance); save(KEYS.stats, stats); save(KEYS.announcements, announcements); save(KEYS.sessions, sessions);
      }
    }
    const syncCopy = document.getElementById("coach-sync-copy");
    const syncDetails = document.getElementById("coach-sync-details");
    const syncFailures = sharedRecordFailures.slice();
    if (requestLoadError) syncFailures.push(["Student requests", requestLoadError]);
    if (profileLoadError) syncFailures.push(["Student profiles", profileLoadError]);
    if (!client || !user) syncFailures.push(["Supabase session", { message: "No active signed-in Supabase session was found." }]);
    if (syncNote) {
      syncNote.hidden = syncFailures.length === 0;
      if (syncCopy && (!client || !user)) syncCopy.textContent = "Refresh after signing in again to reconnect the coach dashboard.";
      if (syncDetails) {
        syncDetails.textContent = syncFailures.map((item) => item[0] + ": " + (item[1]?.message || "Unknown error")).join(" · ");
        syncDetails.hidden = syncFailures.length === 0;
      }
    }
    const managedStudentMarkup = () => {
      const list = document.getElementById("registered-student-list");
      if (!list) return;
      const count = document.getElementById("coach-student-count");
      if (count) { const uniqueStudents = new Set(registrations.map((row) => row.user_id || row.email)); count.textContent = uniqueStudents.size + (uniqueStudents.size === 1 ? " student" : " students"); }
      list.innerHTML = registrations.length ? registrations.map((registration) => {
        const profile = studentProfileFor(registration.user_id);
        const name = profile.full_name || registration.full_name || registration.email || "Student";
        const sport = registration.sport_name || SPORTS.find((item) => item[0] === registration.sport_id)?.[1] || "Sport";
        const status = String(registration.status || "pending").toLowerCase();
        return '<form class="coach-managed-student" data-coach-student-form data-registration-id="' + safe(registration.id) + '">' +
          '<header><div><strong>' + safe(name) + '</strong><small>' + safe(registration.email || "") + ' · ' + safe(sport) + '</small></div><span class="coach-status status-' + safe(status) + '">' + safe(status) + '</span></header>' +
          '<div class="coach-student-fields">' +
          '<label>Student name<input name="full_name" value="' + safe(profile.full_name || registration.full_name || "") + '" required></label>' +
          '<label>Player number<input name="player_number" value="' + safe(registration.player_number || "") + '" inputmode="numeric" placeholder="—"></label>' +
          '<label>Sport position / event<input name="player_position" value="' + safe(registration.player_position || profile.preferred_position || "") + '" placeholder="Position or event"></label>' +
          '<label>Nickname<input name="nickname" value="' + safe(profile.nickname || "") + '"></label>' +
          '<label>Grade / house<input name="grade_house" value="' + safe(profile.grade_house || "") + '"></label>' +
          '<label>Preferred position / event<input name="preferred_position" value="' + safe(profile.preferred_position || "") + '"></label>' +
          '<label class="coach-student-bio">Student bio / goals<textarea name="bio" rows="2">' + safe(profile.bio || "") + '</textarea></label>' +
          '</div><div class="coach-editor-actions"><button class="portal-btn primary" type="submit">Save student details</button></div></form>';
      }).join("") : empty("No student registrations yet", "When students request a sport, their details will appear here for the coach team.");
      list.querySelectorAll("[data-coach-student-form]").forEach((form) => form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const registration = registrations.find((row) => String(row.id) === form.dataset.registrationId);
        if (!registration || !client || !user) return;
        const submit = form.querySelector('button[type="submit"]'), feedback = document.getElementById("student-edit-feedback");
        submit.disabled = true;
        const payload = {
          p_registration_id:String(registration.id),
          p_full_name:form.elements.full_name.value.trim(),
          p_nickname:form.elements.nickname.value.trim(),
          p_grade_house:form.elements.grade_house.value.trim(),
          p_preferred_position:form.elements.preferred_position.value.trim(),
          p_bio:form.elements.bio.value.trim(),
          p_player_number:form.elements.player_number.value.trim(),
          p_player_position:form.elements.player_position.value.trim()
        };
        const { error } = await client.rpc("coach_update_student_record", payload);
        if (error) {
          feedback.textContent = "Could not save student details. Run coach-records-schema.sql in Supabase. " + error.message;
          submit.disabled = false;
          return;
        }
        registration.full_name = payload.p_full_name;
        registration.player_number = payload.p_player_number;
        registration.player_position = payload.p_player_position;
        const profile = studentProfileFor(registration.user_id);
        Object.assign(profile, { user_id:registration.user_id, full_name:payload.p_full_name, nickname:payload.p_nickname, grade_house:payload.p_grade_house, preferred_position:payload.p_preferred_position, bio:payload.p_bio });
        if (!studentProfiles.includes(profile)) studentProfiles.push(profile);
        feedback.textContent = "Student details saved.";
        managedStudentMarkup();
        renderRequests();
        renderStatsOptions();
        renderRoster();
      }));
    };
    managedStudentMarkup();
    const persist =async (table, payload, conflict) => {
      if (!client || !user) return { ok:false, error:"No signed-in coach account is available." };
      let request = client.from(table).upsert(payload, conflict ? { onConflict:conflict } : undefined);
      const { error } = await request;
      return { ok:!error, error:error?.message || "" };
    };
    document.getElementById("coach-kpi-pending").textContent = pending().length;
    document.getElementById("coach-kpi-approved").textContent = approved().length;
    document.getElementById("coach-kpi-attendance").textContent = attendance.length;
    document.getElementById("coach-kpi-stats").textContent = stats.length;
    document.getElementById("coach-nav-pending").textContent = pending().length;

    const requestRows = (items, actions) => items.length ? items.map((r) => {
      const status = String(r.status || "pending").toLowerCase();
      const profile = studentProfileFor(r.user_id);
      const name = profile.full_name || r.full_name || r.email || "Student";
      return '<article class="coach-record"><div class="coach-record-avatar">' + safe(initialsFrom(name)) + '</div><div class="coach-record-main"><strong>' + safe(name) + '</strong><small>' + safe(r.sport_name || SPORTS.find((s) => s[0] === r.sport_id)?.[1] || "Sport") + (r.player_position ? " · " + safe(r.player_position) : "") + (r.email ? " · " + safe(r.email) : "") + '</small></div><span class="coach-status status-' + safe(status) + '">' + safe(status) + '</span>' + (actions && status === "pending" ? '<div class="coach-row-actions"><button class="coach-action approve" type="button" data-status="approved" data-id="' + safe(r.id) + '">Approve</button><button class="coach-action decline" type="button" data-status="rejected" data-id="' + safe(r.id) + '">Decline</button></div>' : "") + "</article>";
    }).join("") : empty("Nothing to review", "New student requests will appear here.");

    function renderRequests() {
      const selected = document.getElementById("coach-sport-filter")?.value || "all";
      const filtered = selected === "all" ? registrations : registrations.filter((r) => r.sport_id === selected);
      document.getElementById("coach-request-count").textContent = filtered.length + (filtered.length === 1 ? " request" : " requests");
      document.getElementById("coach-registrations-list").innerHTML = requestRows(filtered, true);
      document.getElementById("coach-overview-requests").innerHTML = requestRows(pending().slice(0, 3), true);
      root.querySelectorAll("[data-status]").forEach((button) => button.addEventListener("click", async () => {
        const item = registrations.find((r) => String(r.id) === button.dataset.id);
        if (!item) return;
        button.disabled = true;
        if (client && user) {
          const { error } = await client.from("sport_registrations").update({ status: button.dataset.status, reviewed_by:user.id, reviewed_at:new Date().toISOString() }).eq("id", item.id);
          if (error) { document.getElementById("coach-action-feedback").textContent = "Could not update request: " + error.message; button.disabled = false; return; }
        }
        item.status = button.dataset.status;
        managedStudentMarkup();
        document.getElementById("coach-action-feedback").textContent = "Request " + (item.status === "approved" ? "approved" : "declined") + ".";
        document.getElementById("coach-kpi-pending").textContent = pending().length;
        document.getElementById("coach-kpi-approved").textContent = approved().length;
        document.getElementById("coach-nav-pending").textContent = pending().length;
        renderCoachNotifications();
        renderRequests();
        renderStatsOptions();
        renderRoster();
      }));
    }
    document.getElementById("coach-sport-filter")?.addEventListener("change", renderRequests);
    renderRequests();

    const fillSportSelect = (select, includeAll) => { if (!select) return; select.innerHTML = (includeAll ? '<option value="all">All sports</option>' : '<option value="">Choose a sport</option>') + optionList(SPORTS); };
    ["attendance-sport", "stats-sport", "session-sport", "public-roster-sport"].forEach((id) => fillSportSelect(document.getElementById(id), false));
    const publicSportSelect = document.getElementById("public-roster-sport");
    const publicPlayerList = document.getElementById("public-player-list");
    const publicStatList = document.getElementById("public-stat-list");
    if (publicSportSelect) publicSportSelect.value = SPORTS[0][0];

    function renderPublicRosterRows() {
      const players = publicSportData[publicSportSelect.value]?.players || [];
            publicPlayerList.innerHTML = players.map((player, index) => {
        const managed = Boolean(player.registration_id);
        const locked = managed ? " disabled" : "";
        const actions = managed ? '<button class="coach-action" type="button" disabled>Account player</button>' : '<button class="coach-action decline" type="button" data-remove-public-player="' + index + '" aria-label="Remove player">Remove</button>';
        return '<div class="coach-public-player-row" data-registration-id="' + safe(player.registration_id || "") + '"><label>Name<input data-public-player="name" value="' + safe(player.name) + '" autocomplete="off" placeholder="Player name"' + locked + '></label><label>Number<input data-public-player="number" value="' + safe(player.number) + '" inputmode="numeric" placeholder="—"' + locked + '></label><label>Position<input data-public-player="position" value="' + safe(player.position) + '" placeholder="Position"' + locked + '></label>' + actions + '</div>';
      }).join("");
      publicPlayerList.querySelectorAll("[data-remove-public-player]").forEach((button) => button.addEventListener("click", () => { button.closest(".coach-public-player-row").remove(); }));
    }
    function renderPublicStatRows() {
      const rows = (publicSportData[publicSportSelect.value]?.stats || []).slice(0, 3);
      publicStatList.innerHTML = rows.map((row, index) => '<article class="coach-public-stat-row"><strong>Card ' + (index + 1) + '</strong><label>Heading<input data-public-stat="0" value="' + safe(row[0]) + '" placeholder="Most appearances"></label><label>Value<input data-public-stat="1" value="' + safe(row[1]) + '" placeholder="0"></label><label>Leader label<input data-public-stat="2" value="' + safe(row[2]) + '" placeholder="Player"></label><label>Player name<input data-public-stat="3" value="' + safe(row[3]) + '" placeholder="Player name"></label></article>').join("");
    }
    function renderPublicEditors() { renderPublicRosterRows(); renderPublicStatRows(); }
    publicSportSelect?.addEventListener("change", renderPublicEditors);
    renderPublicEditors();
    document.getElementById("public-add-player")?.addEventListener("click", () => {
      const players = publicSportData[publicSportSelect.value].players;
      players.push({ name:"", number:"", position:"" });
      renderPublicRosterRows();
      publicPlayerList.lastElementChild?.querySelector('input[data-public-player="name"]')?.focus();
    });
    document.getElementById("public-save-roster")?.addEventListener("click", async () => {
      const sportId = publicSportSelect.value;
      const players = Array.from(publicPlayerList.querySelectorAll(".coach-public-player-row")).map((row) => ({
        name:row.querySelector('[data-public-player="name"]').value.trim(),
        number:row.querySelector('[data-public-player="number"]').value.trim(),
        position:row.querySelector('[data-public-player="position"]').value.trim(),
        registration_id:row.dataset.registrationId || ""
      })).filter((player) => player.name);
      publicSportData[sportId].players = players;
      savePublicData();
      const result = await persist("coach_public_sports", [{ sport_id:sportId, players:players, stats:publicSportData[sportId].stats, updated_by:user?.id || null, updated_at:new Date().toISOString() }], "sport_id");
      document.getElementById("public-roster-feedback").textContent = result.ok ? "Roster saved. It now appears on the public sport page." : "Roster saved on this device. Run the shared coach setup file to sync it across accounts.";
    });
    document.getElementById("public-save-stats")?.addEventListener("click", async () => {
      const sportId = publicSportSelect.value;
      const stats = Array.from(publicStatList.querySelectorAll(".coach-public-stat-row")).map((row) =>
        Array.from(row.querySelectorAll("[data-public-stat]")).sort((a, b) => Number(a.dataset.publicStat) - Number(b.dataset.publicStat)).map((input) => input.value.trim())
      );
      publicSportData[sportId].stats = stats;
      savePublicData();
      const result = await persist("coach_public_sports", [{ sport_id:sportId, players:publicSportData[sportId].players, stats:stats, updated_by:user?.id || null, updated_at:new Date().toISOString() }], "sport_id");
      document.getElementById("public-stats-feedback").textContent = result.ok ? "Top stat cards saved. They now appear on the public sport page." : "Top stat cards saved on this device. Run the shared coach setup file to sync across accounts.";
    });
    const audience = document.getElementById("announcement-audience");
    if (audience) audience.innerHTML = '<option value="all">All sports</option>' + optionList(SPORTS);
    const today = localDateValue(now);
    ["coach-announcement-form", "coach-session-form"].forEach((id) => { const date = document.querySelector("#" + id + ' input[type="date"]'); if (date) date.value = today; });
    const attendanceWeekInput = document.getElementById("attendance-week");
    if (attendanceWeekInput) attendanceWeekInput.value = weekStartDate(today);

    function localDateValue(date) {
      return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
    }
    function weekStartDate(value) {
      if (!value) return "";
      const date = new Date(value + "T12:00:00");
      if (Number.isNaN(date.getTime())) return value;
      date.setDate(date.getDate() - ((date.getDay() + 6) % 7));
      return localDateValue(date);
    }
    function normalizedPlayerName(name) {
      return String(name || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").trim().toLowerCase().replace(/\s+/g, " ");
    }
    function rosterPlayerSlug(name) {
      return normalizedPlayerName(name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "player";
    }
    const attendanceSportInput = document.getElementById("attendance-sport");
    if (attendanceWeekInput) {
      attendanceWeekInput.addEventListener("change", () => {
        if (attendanceWeekInput.value) attendanceWeekInput.value = weekStartDate(attendanceWeekInput.value);
        renderRoster();
      });
    }
    function getAttendancePlayers(sportId) {
      const approvedPlayers = approved(sportId);
      const registrationById = new Map(approvedPlayers.map((player) => [String(player.id), player]));
      const registrationsByName = new Map();
      approvedPlayers.forEach((player) => {
        const name = normalizedPlayerName(studentProfileFor(player.user_id).full_name || player.full_name || player.email);
        if (!name) return;
        const matches = registrationsByName.get(name) || [];
        matches.push(player);
        registrationsByName.set(name, matches);
      });
      const linkedByName = (name) => {
        const matches = registrationsByName.get(normalizedPlayerName(name)) || [];
        return matches.length === 1 ? matches[0] : null;
      };
      const players = [], seenUsers = new Set(), seenRosterKeys = new Set();
      const addAccountPlayer = (registration) => {
        const userId = String(registration.user_id || "");
        if (userId && seenUsers.has(userId)) return;
        const name = studentProfileFor(registration.user_id).full_name || registration.full_name || registration.email || "Player";
        if (userId) seenUsers.add(userId);
        players.push({
          name,
          number: String(registration.player_number || ""),
          sportName: registration.sport_name || "Squad member",
          studentId: userId,
          playerKey: userId ? "user:" + userId : "registration:" + String(registration.id),
        });
      };
      (publicSportData[sportId]?.players || []).forEach((entry) => {
        const listedName = String(entry.name || "").trim();
        if (!listedName) return;
        const registration = (entry.registration_id && registrationById.get(String(entry.registration_id))) || linkedByName(listedName);
        if (registration) {
          addAccountPlayer(registration);
          return;
        }
        const key = "roster:" + sportId + ":" + rosterPlayerSlug(listedName);
        if (seenRosterKeys.has(key)) return;
        seenRosterKeys.add(key);
        players.push({
          name: listedName,
          number: String(entry.number || ""),
          sportName: SPORTS.find((item) => item[0] === sportId)?.[1] || "Squad member",
          studentId: "",
          playerKey: key,
        });
      });
      approvedPlayers.forEach(addAccountPlayer);
      return players;
    }
    function updateAttendanceCount() {
      const checks = Array.from(document.querySelectorAll("#attendance-roster [data-attendance-checkbox]"));
      const count = document.getElementById("attendance-present-count");
      if (count) count.textContent = checks.filter((input) => input.checked).length + " of " + checks.length + " present";
    }
    function renderRoster() {
      const sportId = attendanceSportInput.value;
      const week = attendanceWeekInput.value;
      const players = getAttendancePlayers(sportId);
      const count = document.getElementById("attendance-roster-count");
      count.textContent = players.length ? players.length + (players.length === 1 ? " player" : " players") : "No players listed yet";
      const roster = document.getElementById("attendance-roster");
      let toolbar = document.getElementById("attendance-roster-actions");
      if (!toolbar) {
        toolbar = document.createElement("div");
        toolbar.id = "attendance-roster-actions";
        toolbar.className = "attendance-roster-actions";
        roster.before(toolbar);
      }
      toolbar.innerHTML = players.length
        ? '<span><strong>Tick the players who attended.</strong><small>Unchecked players will be saved as absent.</small></span><div><b class="attendance-count" id="attendance-present-count">0 of ' + players.length + ' present</b><button type="button" data-attendance-all>Mark all present</button><button type="button" data-attendance-clear>Clear checks</button></div>'
        : "";
      const savedWeek = attendance.filter((row) => row.sportId === sportId && row.date === week);
      roster.innerHTML = players.length ? players.map((player, index) => {
        const saved = savedWeek.find((row) =>
          (row.playerKey && row.playerKey === player.playerKey) ||
          (player.studentId && String(row.studentId || "") === player.studentId) ||
          normalizedPlayerName(row.player) === normalizedPlayerName(player.name)
        );
        const checked = saved && (saved.status === "present" || saved.status === "late") ? " checked" : "";
        return '<label class="attendance-player"><span class="attendance-player-name"><b>' + safe(initialsFrom(player.name)) + '</b><span><strong>' + safe(player.name) + '</strong><small>' + safe(player.sportName) + (player.number ? " · #" + safe(player.number) : "") + '</small></span></span><span class="attendance-check-wrap"><input type="checkbox" name="attendance-' + index + '" data-attendance-checkbox data-player-id="' + safe(player.studentId) + '" data-player-key="' + safe(player.playerKey) + '" data-player-name="' + safe(player.name) + '"' + checked + '><span>Present</span></span></label>';
      }).join("") : empty("No squad roster yet", "Add players in Roster + leaders or approve student join requests to build this sport’s attendance list.");
      roster.onchange = updateAttendanceCount;
      toolbar.querySelector("[data-attendance-all]")?.addEventListener("click", () => {
        roster.querySelectorAll("[data-attendance-checkbox]").forEach((input) => { input.checked = true; });
        updateAttendanceCount();
      });
      toolbar.querySelector("[data-attendance-clear]")?.addEventListener("click", () => {
        roster.querySelectorAll("[data-attendance-checkbox]").forEach((input) => { input.checked = false; });
        updateAttendanceCount();
      });
      updateAttendanceCount();
    }
    attendanceSportInput.addEventListener("change", renderRoster);
    renderRoster();
    document.getElementById("coach-attendance-form").addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget, sportId = form.sport.value, sportName = SPORTS.find((item) => item[0] === sportId)?.[1] || "Sport";
      const checks = Array.from(document.querySelectorAll("#attendance-roster [data-attendance-checkbox]"));
      const feedback = document.getElementById("attendance-feedback");
      if (!checks.length) { feedback.textContent = "There are no players listed for this sport yet."; return; }
      const week = attendanceWeekInput.value;
      if (!week) { feedback.textContent = "Choose the Monday for this attendance week."; return; }
      const sessionNote = form.note.value.trim();
      const newRows = checks.map((input) => ({
        id: crypto.randomUUID(),
        sportId,
        sportName,
        date: week,
        session: sessionNote,
        studentId: input.dataset.playerId || "",
        playerKey: input.dataset.playerKey,
        player: input.dataset.playerName,
        status: input.checked ? "present" : "absent",
        createdAt: new Date().toISOString(),
      }));
      const cloudRows = newRows.map((row) => ({
        student_user_id: row.studentId || null,
        student_name: row.player,
        player_key: row.playerKey,
        sport_id: row.sportId,
        sport_name: row.sportName,
        session_date: row.date,
        status: row.status,
        session_note: row.session,
        coach_id: user.id,
      }));
      const cloud = await persist("coach_attendance", cloudRows, "sport_id,session_date,player_key");
      const rest = attendance.filter((row) => !(row.sportId === sportId && row.date === week));
      attendance.splice(0, attendance.length, ...newRows, ...rest);
      save(KEYS.attendance, attendance);
      feedback.textContent = cloud.ok
        ? "Weekly register saved for " + dateLabel(week) + "."
        : "Saved on this device only. " + (cloud.error || "Run coach-attendance-roster-schema.sql to enable shared attendance for every listed player.");
      renderRoster();
      renderAttendanceHistory();
      updateOverview();
    });
    function renderAttendanceHistory() {
      const target = document.getElementById("attendance-history");
      const groups = new Map();
      attendance.forEach((row) => {
        if (!row.sportId || !row.date) return;
        const key = row.sportId + "|" + row.date;
        if (!groups.has(key)) groups.set(key, { sportId:row.sportId, sportName:row.sportName || SPORTS.find((item) => item[0] === row.sportId)?.[1] || "Sport", date:row.date, session:row.session || "", rows:[] });
        const group = groups.get(key);
        if (!group.session && row.session) group.session = row.session;
        group.rows.push(row);
      });
      const latest = Array.from(groups.values()).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 8);
      target.innerHTML = latest.length ? latest.map((group) => {
        const present = group.rows.filter((row) => row.status === "present" || row.status === "late").length;
        const weekText = group.date === weekStartDate(group.date) ? "Week of " + dateLabel(group.date) : "Session on " + dateLabel(group.date);
        return '<article class="attendance-history-card"><div><strong>' + safe(group.sportName) + ' · ' + safe(weekText) + '</strong><small>' + present + ' of ' + group.rows.length + ' present' + (group.session ? ' · ' + safe(group.session) : '') + '</small></div><button type="button" data-open-attendance="' + safe(group.sportId) + '" data-attendance-date="' + safe(group.date) + '">Edit register</button></article>';
      }).join("") : empty("No attendance recorded", "Saved weekly registers will appear here.");
      target.querySelectorAll("[data-open-attendance]").forEach((button) => button.addEventListener("click", () => {
        attendanceSportInput.value = button.dataset.openAttendance;
        attendanceWeekInput.value = button.dataset.attendanceDate;
        document.getElementById("coach-attendance-form").note.value =
          groups.get(button.dataset.openAttendance + "|" + button.dataset.attendanceDate)?.session || "";
        renderRoster();
        document.getElementById("coach-attendance-form").scrollIntoView({ behavior:"smooth", block:"start" });
      }));
    }
    renderAttendanceHistory();

    const statsSport = document.getElementById("stats-sport"), statsPlayer = document.getElementById("stats-player"), statsMetric = document.getElementById("stats-metric");
    function renderStatsOptions() {
      const sportId = statsSport.value, players = approved(sportId);
      statsPlayer.innerHTML = players.length ? optionList(players.map((p) => [p.user_id || p.id, studentProfileFor(p.user_id).full_name || p.full_name || p.email || "Student"]), "") : '<option value="">Approve players first</option>';
      statsMetric.innerHTML = optionList((METRICS[sportId] || []).map((metric) => [metric, metric]), "");
    }
    statsSport.addEventListener("change", renderStatsOptions); renderStatsOptions();
    document.getElementById("coach-stats-form").addEventListener("submit", async (event) => {
      event.preventDefault(); const form = event.currentTarget, player = approved(form.sport.value).find((p) => String(p.user_id || p.id) === form.player.value);
      const entry = { id: crypto.randomUUID(), sportId: form.sport.value, sportName: SPORTS.find((s) => s[0] === form.sport.value)?.[1] || "Sport", studentId: form.player.value, player: player?.full_name || player?.email || "Player", metric: form.metric.value, value: Number(form.value.value), note: form.note.value.trim(), date: today };
      const cloud = await persist("coach_player_stats", [{ student_user_id:entry.studentId, player_name:entry.player, sport_id:entry.sportId, sport_name:entry.sportName, metric:entry.metric, value:entry.value, note:entry.note, recorded_on:entry.date, coach_id:user.id }]);
      stats.unshift(entry); save(KEYS.stats, stats); form.reset(); renderStatsOptions(); renderStatsHistory(); renderScoringLeaders(); document.getElementById("stats-feedback").textContent = cloud.ok ? "Player update saved." : "Saved on this device only. " + (cloud.error || "Run the coach records setup file to enable account sync."); document.getElementById("coach-kpi-stats").textContent = stats.length; updateOverview();
    });
    function renderScoringLeaders() {
      const target = document.getElementById("coach-scoring-leaders");
      if (!target) return;
      const leaders = SPORTS.map(([sportId, sportName]) => {
        const metric = SCORING_METRICS[sportId];
        const totals = new Map();
        stats.filter((row) => row.sportId === sportId && row.metric === metric).forEach((row) => {
          const key = row.studentId || row.player;
          const current = totals.get(key) || { name:row.player, value:0 };
          current.value += Number(row.value) || 0;
          totals.set(key, current);
        });
        const top = Array.from(totals.values()).sort((a, b) => b.value - a.value)[0];
        return top ? '<article class="coach-leader-row"><span><strong>' + safe(sportName) + '</strong><small>' + safe(metric) + '</small></span><b>' + safe(top.name) + '</b><em>' + safe(top.value) + '</em></article>' : "";
      }).filter(Boolean);
      target.innerHTML = leaders.length ? leaders.join("") : empty("No scores entered yet", "Sport leaders appear after coaches record goals, points, medals or wins.");
    }
    function renderStatsHistory() {
      document.getElementById("stats-history").innerHTML = stats.length ? stats.slice(0, 10).map((r) => '<article class="coach-history-row"><span class="history-dot dot-purple"></span><div><strong>' + safe(r.player) + ' · ' + safe(r.metric) + '</strong><small>' + safe(r.sportName) + ' · ' + dateLabel(r.date) + (r.note ? " · " + safe(r.note) : "") + '</small></div><b class="record-value">' + safe(r.value) + '</b></article>').join("") : empty("No player updates yet", "Goals, wins and other records you enter will appear here.");
    }
    renderStatsHistory();
    renderScoringLeaders();

    const announcementForm = document.getElementById("coach-announcement-form");
    announcementForm.addEventListener("submit", async (event) => {
      event.preventDefault(); const form = event.currentTarget, target = SPORTS.find((s) => s[0] === form.audience.value);
      const entry = { id: crypto.randomUUID(), audience: form.audience.value, sportName: target?.[1] || "All sports", date: form.date.value, title: form.title.value.trim(), body: form.body.value.trim(), createdAt: new Date().toISOString() };
      const cloud = await persist("coach_announcements", [{ audience:entry.audience, sport_name:entry.sportName, title:entry.title, body:entry.body, publish_date:entry.date, coach_id:user.id }]);
      announcements.unshift(entry); save(KEYS.announcements, announcements); form.reset(); form.date.value = today; renderAnnouncements(); document.getElementById("announcement-feedback").textContent = cloud.ok ? "Announcement published." : "Saved on this device only. " + (cloud.error || "Run the coach records setup file to enable account sync."); updateOverview();
    });
    function renderAnnouncements() {
      document.getElementById("announcement-history").innerHTML = announcements.length ? announcements.slice(0, 8).map((a) => '<article class="coach-announcement"><span class="coach-eyebrow">' + safe(a.sportName) + ' · ' + dateLabel(a.date) + '</span><h4>' + safe(a.title) + '</h4><p>' + safe(a.body) + '</p></article>').join("") : empty("No announcements yet", "Your published updates will appear here.");
    }
    renderAnnouncements();

    const sessionForm = document.getElementById("coach-session-form");
    sessionForm.addEventListener("submit", async (event) => {
      event.preventDefault(); const form = event.currentTarget, sport = SPORTS.find((s) => s[0] === form.sport.value);
      const entry = { id: crypto.randomUUID(), sportId: form.sport.value, sport: sport?.[1] || "Sport", date: form.date.value, time: form.time.value, focus: form.focus.value.trim(), notes: form.notes.value.trim(), createdAt: new Date().toISOString() };
      const cloud = await persist("coach_sessions", [{ sport_id:entry.sportId, sport_name:entry.sport, session_date:entry.date, start_time:entry.time || null, focus:entry.focus, notes:entry.notes, coach_id:user.id }]);
      sessions.unshift(entry); save(KEYS.sessions, sessions); form.reset(); form.date.value = today; renderSessions(); document.getElementById("session-feedback").textContent = cloud.ok ? "Session saved." : "Saved on this device only. " + (cloud.error || "Run the coach records setup file to enable account sync."); updateOverview();
    });
    function renderSessions() {
      document.getElementById("coach-session-list").innerHTML = sessions.length ? sessions.slice(0, 10).map((s) => '<article class="coach-history-row"><span class="history-dot dot-green"></span><div><strong>' + safe(s.sport) + ' · ' + safe(s.focus) + '</strong><small>' + dateLabel(s.date) + (s.time ? " · " + safe(s.time) : "") + (s.notes ? " · " + safe(s.notes) : "") + '</small></div></article>').join("") : empty("No sessions planned", "Add a practice or team session to start the diary.");
    }
    renderSessions();

    function updateOverview() {
      document.getElementById("coach-overview-recent").innerHTML = announcements.length ? announcements.slice(0, 3).map((a) => '<article class="coach-history-row"><span class="history-dot dot-blue"></span><div><strong>' + safe(a.title) + '</strong><small>' + safe(a.sportName) + ' · ' + dateLabel(a.date) + '</small></div></article>').join("") : empty("Your updates will show here", "Recent announcements and session activity will be gathered here.");
    }
    updateOverview();
  }

  whenAuthReady(initCoach);
})();
