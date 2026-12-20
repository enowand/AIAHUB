(function () {
  "use strict";

  const { safe, initialsFrom, whenAuthReady } = window.AIA_PORTAL;
  const PAGE = document.body.dataset.studentPage || "overview";
  const PAGE_NAMES = { overview: "Overview", sports: "My Sports", schedule: "Schedule", progress: "Progress", profile: "My Profile" };
  const SPORTS = [
    ["football", "Football", "Pitch sport", "60 places"], ["basketball", "Basketball", "Court sport", "50 places"],
    ["table-tennis", "Table Tennis", "Singles & doubles", "24 places"], ["volleyball", "Volleyball", "Court sport", "40 places"],
    ["netball", "Netball", "Court sport", "30 places"], ["swimming", "Swimming", "Pool · individual events", "30 places"],
    ["chess", "Chess", "Strategy", "35 places"]
  ];
  const ACCENTS = ["red", "orange", "yellow", "green", "teal", "blue", "purple", "pink"];
  const KEY_SPORT = "aia-exercise-profile:";
  let auth = { user: null, client: null }, profile = {}, registrations = [], workouts = [], savedPlan = null, sharedCoachAnnouncements = [], sharedCoachSessions = [], fullName = "Student athlete", email = "";
  let profileSyncError = "";

  function exerciseData() {
    try { return JSON.parse(localStorage.getItem(KEY_SPORT + (auth.user?.id || "guest")) || "{}"); }
    catch (_) { return {}; }
  }
  function dayKey(date) { return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0"); }
  function streakCount() {
    const days = new Set(workouts.map((w) => w.date));
    const date = new Date(); date.setHours(0, 0, 0, 0);
    if (!days.has(dayKey(date))) date.setDate(date.getDate() - 1);
    let count = 0;
    while (days.has(dayKey(date)) && count < 365) { count++; date.setDate(date.getDate() - 1); }
    return count;
  }
  function registrationStatus(reg) {
    const status = String(reg?.status || "pending").toLowerCase();
    return status === "approved" ? ["Active", "approved"] : status === "rejected" ? ["Coach declined", "rejected"] : ["Awaiting coach", "pending"];
  }
  function openSportLink(id) { return SPORTS.some((sport) => sport[0] === id) ? id + ".html" : "sports.html"; }
  function pageHeader(kicker, title, intro, action) {
    return '<header class="page-heading"><div><span class="eyebrow"><i></i>' + safe(kicker) + '</span><h1>' + safe(title) + '</h1><p>' + safe(intro) + '</p></div>' + (action || "") + '</header>';
  }
  function statCard(label, value, note, accent) {
    return '<article class="student-stat accent-' + accent + '"><span>' + safe(label) + '</span><strong>' + safe(value) + '</strong><small>' + safe(note) + '</small></article>';
  }
  function emptyBox(title, text) { return '<div class="empty-state"><span class="empty-mark" aria-hidden="true">✦</span><div><strong>' + safe(title) + '</strong><p>' + safe(text) + '</p></div></div>'; }
  function setIdentity() {
    const shownName = profile.nickname ? fullName + ' · ' + profile.nickname : fullName;
    const name = document.getElementById("student-display-name"), meta = document.getElementById("student-meta-line"), avatar = document.getElementById("student-avatar");
    if (name) name.textContent = shownName;
    if (meta) meta.textContent = [email, profile.grade_house].filter(Boolean).join(" · ") || "Student account";
    if (avatar) {
      const picture = localStorage.getItem("aia-student-avatar:" + (auth.user?.id || "guest"));
      if (picture) { avatar.textContent = ""; avatar.style.backgroundImage = 'url("' + picture + '")'; avatar.classList.add("has-photo"); }
      else { avatar.textContent = initialsFrom(profile.nickname || fullName); avatar.classList.remove("has-photo"); avatar.style.backgroundImage = ""; }
    }
    const label = document.getElementById("page-label"); if (label) label.textContent = PAGE_NAMES[PAGE] || "Overview";
    document.querySelectorAll("[data-page-link]").forEach((link) => link.classList.toggle("active", link.dataset.pageLink === PAGE));
  }
  function setupStudentNavigation() {
    const nav = document.querySelector(".sidebar-group:not(.site-links) .student-side-nav");
    if (nav && !nav.parentElement.classList.contains("nav-scroll-wrap")) {
      const wrapper = document.createElement("div"); wrapper.className = "nav-scroll-wrap";
      const previous = document.createElement("button"), next = document.createElement("button");
      previous.className = "nav-scroll-button"; next.className = "nav-scroll-button";
      previous.type = next.type = "button"; previous.setAttribute("aria-label", "Scroll navigation left"); next.setAttribute("aria-label", "Scroll navigation right");
      previous.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
      next.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
      nav.parentNode.insertBefore(wrapper, nav); wrapper.append(previous, nav, next);
      previous.addEventListener("click", () => nav.scrollBy({ left: -200, behavior: "smooth" }));
      next.addEventListener("click", () => nav.scrollBy({ left: 200, behavior: "smooth" }));
      nav.addEventListener("wheel", (event) => {
        const horizontal = window.matchMedia("(max-width: 850px)").matches;
        const canScroll = horizontal ? nav.scrollWidth > nav.clientWidth : nav.scrollHeight > nav.clientHeight;
        if (canScroll && Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
          event.preventDefault();
          if (horizontal) nav.scrollLeft += event.deltaY;
          else nav.scrollTop += event.deltaY;
        }
      }, { passive: false });
    }
    const logout = document.getElementById("student-logout");
    if (logout) {
      logout.hidden = !auth.user;
      logout.addEventListener("click", signOut);
    }
    const menuButton = document.getElementById("profile-menu-toggle");
    const menu = document.getElementById("profile-menu-popover");
    const menuLogout = document.getElementById("profile-menu-logout");
    if (menuButton && menu) {
      menuButton.addEventListener("click", () => {
        const open = menuButton.getAttribute("aria-expanded") !== "true";
        menuButton.setAttribute("aria-expanded", String(open));
        menu.hidden = !open;
      });
      document.addEventListener("click", (event) => {
        if (!event.target.closest(".profile-menu")) { menu.hidden = true; menuButton.setAttribute("aria-expanded", "false"); }
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") { menu.hidden = true; menuButton.setAttribute("aria-expanded", "false"); }
      });
    }
    if (menuLogout) { menuLogout.hidden = !auth.user; menuLogout.addEventListener("click", signOut); }
  }
  async function signOut(event) {
    const button = event?.currentTarget;
    if (button) button.disabled = true;
    try { if (auth.client) await auth.client.auth.signOut(); }
    finally { window.location.href = "index.html"; }
  }
  function renderOverview() {
    const active = registrations.filter((r) => String(r.status).toLowerCase() === "approved").length;
    const pending = registrations.filter((r) => String(r.status || "pending").toLowerCase() === "pending").length;
    const content = document.getElementById("student-page-content");
    const next = '<a class="button button-purple" href="student-sports.html">Explore sports <span aria-hidden="true">↗</span></a>';
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const monday = new Date(today); monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    const weekWorkouts = workouts.filter((item) => item.date >= dayKey(monday));
    const weekTarget = Number(savedPlan?.days) || 3;
    const goalProgress = Math.min(100, Math.round((weekWorkouts.length / weekTarget) * 100));
    const activeDays = new Set(weekWorkouts.map((item) => item.date)).size;
    const consistency = Math.round((activeDays / 7) * 100);
    const streakProgress = Math.min(100, Math.round((streakCount() / 7) * 100));
    const rings = '<div class="training-rings" role="img" aria-label="Weekly goal ' + goalProgress + ' percent, consistency ' + consistency + ' percent, streak ' + streakProgress + ' percent"><svg viewBox="0 0 180 180" aria-hidden="true"><circle class="ring-track ring-outer" cx="90" cy="90" r="76"/><circle class="ring-value ring-outer" cx="90" cy="90" r="76" stroke-dasharray="477.5" stroke-dashoffset="' + (477.5 * (1 - goalProgress / 100)) + '"/><circle class="ring-track ring-middle" cx="90" cy="90" r="58"/><circle class="ring-value ring-middle" cx="90" cy="90" r="58" stroke-dasharray="364.4" stroke-dashoffset="' + (364.4 * (1 - consistency / 100)) + '"/><circle class="ring-track ring-inner" cx="90" cy="90" r="40"/><circle class="ring-value ring-inner" cx="90" cy="90" r="40" stroke-dasharray="251.3" stroke-dashoffset="' + (251.3 * (1 - streakProgress / 100)) + '"/></svg><span>' + weekWorkouts.length + '<small>this week</small></span></div>';
    const mySports = registrations.slice(0, 3).map((reg, index) => {
      const status = registrationStatus(reg);
      return '<article class="sport-row accent-' + ACCENTS[index % ACCENTS.length] + '"><span class="sport-orb" aria-hidden="true"></span><div><strong>' + safe(reg.sport_name || SPORTS.find((s) => s[0] === reg.sport_id)?.[1] || "Sport") + '</strong><small>' + safe(status[0] === "Active" ? "Coach approved · squad active" : status[0] === "Awaiting coach" ? "Your coach will review this request" : "Contact your coach for details") + '</small></div><span class="status-pill ' + status[1] + '">' + status[0] + '</span></article>';
    }).join("");
    content.innerHTML = pageHeader("YOUR AIA SPORTS HOME", "Welcome back, " + (profile.nickname || fullName.split(" ")[0]), "A clear snapshot of your teams and personal training.", next) +
      '<section class="student-stat-grid" aria-label="At a glance">' + statCard("Active sports", active, "Coach-approved squads", "green") + statCard("Awaiting approval", pending, "Requests with coaches", "orange") + statCard("Workouts logged", workouts.length, "Personal training sessions", "blue") + statCard("Current streak", streakCount() + " days", "From your exercise log", "purple") + '</section>' +
      '<div class="overview-grid"><div class="overview-stack overview-stack-primary"><section class="content-card overview-sports accent-red"><div class="card-heading"><div><span class="section-kicker">YOUR TEAMS</span><h2>My sports</h2></div><a href="student-sports.html">View all <span aria-hidden="true">↗</span></a></div>' +
      (mySports || emptyBox("No sport requests yet", "Choose a sport to send a join request. Your coach will review it.")) + '</section>' +
      '<section class="content-card overview-progress accent-purple"><div class="card-heading"><div><span class="section-kicker">PERSONAL TRAINING</span><h2>Progress</h2></div><a href="student-progress.html">See progress <span aria-hidden="true">↗</span></a></div><div class="progress-callout">' + rings + '<div class="progress-details"><strong>' + (savedPlan ? safe(savedPlan.sportName || "Your workout plan") : "Start with a personal plan") + '</strong><p>' + (savedPlan ? safe(savedPlan.focus || "Your plan is ready on the Exercise page.") : "Build a routine for your sport and log sessions as you go.") + '</p><div class="ring-legend"><span><i class="legend-yellow"></i>Weekly goal ' + goalProgress + '%</span><span><i class="legend-blue"></i>Consistency ' + consistency + '%</span><span><i class="legend-pink"></i>Streak ' + streakProgress + '%</span></div><a href="exercise.html">Open Exercise <span aria-hidden="true">→</span></a></div></div></section></div>' +
      '<div class="overview-stack overview-stack-secondary"><section class="content-card overview-schedule accent-green"><div class="card-heading"><div><span class="section-kicker">YOUR WEEK</span><h2>Schedule</h2></div><a href="student-schedule.html">Open schedule <span aria-hidden="true">↗</span></a></div>' + emptyBox("Your schedule will appear here", "When dated activities are added to the school calendar, you will find them on this page.") + '</section>' +
      '<section class="content-card overview-profile accent-orange"><div class="card-heading"><div><span class="section-kicker">ACCOUNT</span><h2>My profile</h2></div><a href="student-profile.html">Edit profile <span aria-hidden="true">↗</span></a></div><p class="profile-summary">' + safe([profile.grade_house, profile.preferred_position].filter(Boolean).join(" · ") || "Add your school details and profile picture.") + '</p></section></div></div>';
  }
  function renderSports() {
    const content = document.getElementById("student-page-content");
    const registeredRows = registrations.map((reg, i) => {
      const status = registrationStatus(reg), sport = SPORTS.find((s) => s[0] === reg.sport_id), id = sport?.[0] || "";
      const sub = status[1] === "approved" ? "Your coach approved your place. Your squad is active." : status[1] === "pending" ? "Your request is waiting for your coach to review." : "Your coach has not approved this request. Speak with them if you need help.";
      return '<article class="registration-card accent-' + ACCENTS[i % ACCENTS.length] + '"><div class="sport-orb" aria-hidden="true"></div><div class="registration-copy"><span class="section-kicker">' + safe(sport?.[2] || "SPORT") + '</span><h2>' + safe(reg.sport_name || sport?.[1] || "Sport") + '</h2><p>' + safe(sub) + '</p><span class="status-pill ' + status[1] + '">' + status[0] + '</span></div>' + (status[1] === "approved" ? '<a class="button button-outline" href="' + openSportLink(id) + '">Open sport <span aria-hidden="true">↗</span></a>' : '') + '</article>';
    }).join("");
    const cards = SPORTS.map((sport, i) => {
      const reg = registrations.find((r) => r.sport_id === sport[0] || String(r.sport_name || "").toLowerCase() === sport[1].toLowerCase());
      const status = reg ? registrationStatus(reg) : null;
      const action = !reg ? '<button class="button button-accent-' + ACCENTS[i] + '" type="button" data-join="' + sport[0] + '">Request to join</button>' : '<span class="status-pill ' + status[1] + '">' + status[0] + '</span>';
      return '<article class="category-card accent-' + ACCENTS[i] + '"><span class="category-orb" aria-hidden="true"></span><span class="category-label">' + safe(sport[2]) + '</span><h2>' + safe(sport[1]) + '</h2><p>' + safe(sport[3]) + ' · Join requests need coach approval.</p>' + action + '</article>';
    }).join("");
    content.innerHTML = pageHeader("STUDENT ACCOUNT", "My sports", "Manage your sport requests and check which squads your coaches have approved.", '<a class="button button-outline" href="sports.html">Browse sports hub <span aria-hidden="true">↗</span></a>') +
      '<div class="student-stat-grid compact-stats">' + statCard("Active squads", registrations.filter((r) => String(r.status).toLowerCase() === "approved").length, "Coach approved", "green") + statCard("Waiting for review", registrations.filter((r) => String(r.status || "pending").toLowerCase() === "pending").length, "Coach decision pending", "orange") + '</div>' +
      '<section class="content-card page-section"><div class="card-heading"><div><span class="section-kicker">REQUEST STATUS</span><h2>Your registrations</h2></div></div>' + (registeredRows || emptyBox("Nothing here yet", "Send a request for a sport below. It will stay pending until your coach reviews it.")) + '</section>' +
      '<section class="page-section"><div class="card-heading"><div><span class="section-kicker">FIND YOUR GAME</span><h2>Choose a sport</h2></div><span class="subtle-label">' + SPORTS.length + ' categories</span></div><div class="category-grid">' + cards + '</div><p class="page-note" id="sport-feedback" role="status" aria-live="polite"></p></section>';
    content.querySelectorAll("[data-join]").forEach((button) => button.addEventListener("click", () => requestSport(button)));
  }
  async function requestSport(button) {
    const feedback = document.getElementById("sport-feedback"), sport = SPORTS.find((s) => s[0] === button.dataset.join);
    if (!auth.client || !auth.user) { location.href = "auth.html?mode=login&next=student-sports.html"; return; }
    button.disabled = true; button.textContent = "Sending request…";
    const { data, error } = await auth.client.from("sport_registrations").insert({ user_id: auth.user.id, sport_id: sport[0], sport_name: sport[1], full_name: fullName, email: email, status: "pending" }).select().single();
    if (error) { button.disabled = false; button.textContent = "Request to join"; if (feedback) feedback.textContent = error.message || "Could not send your request."; return; }
    registrations.unshift(data || { sport_id: sport[0], sport_name: sport[1], status: "pending", created_at: new Date().toISOString() });
    renderSports();
  }
  function renderSchedule() {
    const content = document.getElementById("student-page-content");
    let sessions = []; try { sessions = JSON.parse(localStorage.getItem("aia-coach-sessions") || "[]"); } catch (_) {}
    if (sharedCoachSessions.length) sessions = sharedCoachSessions;
    const sessionMarkup = sessions.slice(0, 5).map((session) => '<article class="notice-row"><span class="timeline-mark" aria-hidden="true"></span><div><span class="section-kicker">COACH SESSION</span><h3>' + safe(session.sport || session.sport_name || "Team session") + (session.focus ? " · " + safe(session.focus) : "") + '</h3><p>' + safe(session.notes || "A session has been added by your coach.") + '</p><small>' + safe(session.date || session.session_date || "Date to be confirmed") + (session.time || session.start_time ? " · " + safe(session.time || session.start_time) : "") + '</small></div></article>').join("");
    let notices = sharedCoachAnnouncements;
    if (!notices.length) { try { notices = JSON.parse(localStorage.getItem("aia-coach-announcements") || "[]"); } catch (_) {} }
    const announcementMarkup = notices.slice(0, 6).map((notice) => '<article class="notice-row"><span class="timeline-mark" aria-hidden="true"></span><div><span class="section-kicker">' + safe(notice.sport_name || notice.sportName || "ALL SPORTS") + ' · ' + safe(notice.publish_date || notice.date || "") + '</span><h3>' + safe(notice.title) + '</h3><p>' + safe(notice.body) + '</p></div></article>').join("");
    content.innerHTML = pageHeader("DATES FOR YOUR DIARY", "Schedule", "Keep track of school fixtures, practices, and activities shared with your teams.", '<a class="button button-outline" href="home.html#upcoming-events">School calendar <span aria-hidden="true">↗</span></a>') +
      '<section class="content-card page-section"><div class="card-heading"><div><span class="section-kicker">UPCOMING</span><h2>Dates and activities</h2></div></div>' + (sessionMarkup || emptyBox("No dated activities yet", "Your coaches have not added dated fixtures or practices to the student calendar. Check back when the schedule is published.")) + '</section>' +
      '<section class="content-card page-section"><div class="card-heading"><div><span class="section-kicker">COACH UPDATES</span><h2>Announcements</h2></div></div>' + (announcementMarkup || emptyBox("No announcements yet", "Updates from your coaches will appear here.")) + '</section>';
  }
  function renderProgress() {
    const content = document.getElementById("student-page-content"), total = workouts.length, streak = streakCount(), target = Number(savedPlan?.days) || 3;
    const lastSeven = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (6 - i)); return d; });
    const set = new Set(workouts.map((w) => w.date));
    const bars = lastSeven.map((date, index) => { const count = workouts.filter((w) => w.date === dayKey(date)).length; const colors = ["red", "orange", "yellow", "green", "teal", "blue", "purple"]; return '<div class="chart-day"><span class="chart-bar ' + (count ? "has-workout bar-" + colors[index] : "") + '" style="--bar:' + Math.max(8, Math.min(100, count * 75)) + '%"></span><small>' + date.toLocaleDateString(undefined, { weekday: "short" }) + '</small></div>'; }).join("");
    const achievements = [["Profile started", "Your AIA Hub student account is ready.", Boolean(auth.user?.created_at)], ["Plan maker", "Build a personal exercise plan.", Boolean(savedPlan)], ["First session", "Log your first exercise session.", total > 0], ["Three-day rhythm", "Train on three consecutive days.", streak >= 3], ["Ten sessions", "Log ten workouts in total.", total >= 10]];
    content.innerHTML = pageHeader("YOUR SEASON", "Progress", "A personal view of your workouts, consistency, and training milestones.", '<a class="button button-colorful" href="exercise.html">Open Exercise <span aria-hidden="true">↗</span></a>') +
      '<section class="student-stat-grid">' + statCard("Sessions logged", total, "Personal workout log", "green") + statCard("Current streak", streak + " days", "Consecutive days", "orange") + statCard("This week", workouts.filter((w) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return w.date >= dayKey(d); }).length + " / " + target, "Planned sessions", "blue") + statCard("Training level", total >= 15 ? "Elite" : total >= 10 ? "Ready" : total >= 5 ? "Growing" : "Starter", "Based on your logged sessions", "purple") + '</section>' +
      '<div class="progress-grid"><section class="content-card page-section"><div class="card-heading"><div><span class="section-kicker">LAST SEVEN DAYS</span><h2>Workout rhythm</h2></div></div><div class="week-chart" role="img" aria-label="Workouts logged in the last seven days">' + bars + '</div><p class="page-note">Each bar represents a day with a logged exercise session.</p></section><section class="content-card page-section"><div class="card-heading"><div><span class="section-kicker">PLAN</span><h2>' + (savedPlan ? safe(savedPlan.sportName || "Your routine") : "Build your routine") + '</h2></div></div>' + (savedPlan ? '<div class="plan-summary"><strong>' + safe(savedPlan.focus || "Personal training plan") + '</strong><p>' + safe(savedPlan.days || 3) + ' planned sessions each week. Your detailed routine is on the Exercise page.</p><a href="exercise.html">View routine <span aria-hidden="true">↗</span></a></div>' : emptyBox("No exercise plan saved", "Build a plan on the Exercise page to track your personal training here.")) + '</section></div>' +
      '<section class="content-card page-section"><div class="card-heading"><div><span class="section-kicker">MILESTONES</span><h2>Achievements</h2></div><span class="subtle-label">' + achievements.filter((x) => x[2]).length + ' earned</span></div><div class="achievement-grid">' + achievements.map((a, i) => '<article class="achievement-card accent-' + ACCENTS[(i + 2) % ACCENTS.length] + (a[2] ? " earned" : "") + '"><span class="achievement-icon" aria-hidden="true">' + (a[2] ? "✓" : "·") + '</span><div><strong>' + safe(a[0]) + '</strong><p>' + safe(a[1]) + '</p></div><span class="achievement-state">' + (a[2] ? "Earned" : "In progress") + '</span></article>').join("") + '</div></section>' +
      '<p class="data-note">This page tracks your personal exercise log. Official team attendance and match statistics are managed by your coaches.</p>';
  }
  function renderProfile() {
    const content = document.getElementById("student-page-content"), photo = localStorage.getItem("aia-student-avatar:" + (auth.user?.id || "guest"));
    content.innerHTML = pageHeader("YOUR ACCOUNT", "My profile", "Manage the personal details shown in your student account.") +
      '<section class="content-card profile-card"><div class="profile-photo-block"><div class="profile-photo" id="profile-photo-preview"' + (photo ? ' style="background-image:url(&quot;' + photo + '&quot;)"' : "") + '>' + (photo ? "" : '<span id="profile-initials">' + safe(initialsFrom(profile.nickname || fullName)) + '</span>') + '</div><div><span class="section-kicker">PROFILE PHOTO</span><h2>' + safe(profile.nickname || fullName) + '</h2><p>Choose a clear photo. It is saved in this browser on this device.</p><label class="button button-outline upload-button" for="profile-photo-input">Choose photo</label><input id="profile-photo-input" type="file" accept="image/*" hidden></div></div>' +
      '<form class="profile-form" id="student-profile-form"><label>Full name<input name="fullName" type="text" required></label><label>Nickname<input name="nickname" type="text" placeholder="Name shown around your dashboard"></label><label>Grade / house<input name="gradeHouse" type="text" placeholder="For example: Year 10 · Lions House"></label><label>Preferred position or event<input name="preferredPosition" type="text" placeholder="For example: Defender or 100m freestyle"></label><label class="field-wide">About me / sports goals<textarea name="bio" rows="4" placeholder="What would you like to work on this season?"></textarea></label><div class="field-wide form-actions"><button class="button button-colorful" type="submit">Save profile <span aria-hidden="true">✓</span></button><p class="page-note" id="profile-feedback" role="status" aria-live="polite"></p></div></form></section>';
    const form = document.getElementById("student-profile-form");
    form.elements.fullName.value = fullName; form.elements.nickname.value = profile.nickname || ""; form.elements.gradeHouse.value = profile.grade_house || ""; form.elements.preferredPosition.value = profile.preferred_position || ""; form.elements.bio.value = profile.bio || "";
    form.addEventListener("submit", saveProfile);
    document.getElementById("profile-photo-input").addEventListener("change", savePhoto);
  }
  async function saveProfile(event) {
    event.preventDefault(); const form = event.currentTarget, note = document.getElementById("profile-feedback");
    fullName = form.elements.fullName.value.trim(); profile.nickname = form.elements.nickname.value.trim(); profile.grade_house = form.elements.gradeHouse.value.trim(); profile.preferred_position = form.elements.preferredPosition.value.trim(); profile.bio = form.elements.bio.value.trim();
    localStorage.setItem("aia-student-profile:" + (auth.user?.id || "guest"), JSON.stringify({ full_name: fullName, nickname: profile.nickname, grade_house: profile.grade_house, preferred_position: profile.preferred_position, bio: profile.bio }));
    if (auth.client && auth.user) {
      const { error } = await auth.client.from("student_profiles").upsert({ user_id: auth.user.id, full_name: fullName, nickname: profile.nickname, grade_house: profile.grade_house, preferred_position: profile.preferred_position, bio: profile.bio, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
      if (error) {
        note.innerHTML = 'Profile saved on this device only. To turn on account sync, run the <a href="student-profile-schema.sql" download>student profile setup file</a> once in your Supabase SQL Editor.';
        note.classList.add("sync-warning");
        setIdentity();
        return;
      }
    } else {
      ["nickname", "grade_house", "preferred_position", "bio"].forEach((key) => localStorage.setItem("aia-preview-" + key.replace("grade_house", "house").replace("preferred_position", "pos"), profile[key]));
      localStorage.setItem("aia-preview-name", fullName);
    }
    note.classList.remove("sync-warning"); setIdentity(); note.textContent = auth.user ? "Profile saved to your account." : "Preview profile saved on this device.";
  }
  async function savePhoto(event) {
    const input = event.target, file = input.files?.[0]; if (!file) return;
    const note = document.getElementById("profile-feedback");
    if (file.size > 8 * 1024 * 1024) {
      if (note) note.textContent = "Choose a photo smaller than 8 MB.";
      input.value = "";
      return;
    }
    if (note) note.textContent = "Preparing your photo…";
    try {
      const prepared = await window.AIA_PORTAL.prepareProfilePhoto(file, { size: 420, square: true, quality: 0.78 });
      const storageKey = "aia-student-avatar:" + (auth.user?.id || "guest");
      localStorage.setItem(storageKey, prepared.dataUrl);
      const preview = document.getElementById("profile-photo-preview");
      preview.style.backgroundImage = 'url("' + prepared.dataUrl + '")';
      preview.textContent = "";
      setIdentity();
      if (note) note.textContent = "Profile photo updated on this device.";
    } catch (error) {
      if (note) note.textContent = error.message || "Could not save this photo. Try a JPG, PNG, or WebP image.";
    } finally {
      input.value = "";
    }
  }
  async function init(detail) {
    auth.user = detail?.user || window.AIA_AUTH?.user || null; auth.client = window.AIA_AUTH?.client || null;
    const metaName = auth.user?.user_metadata?.full_name || "";
    fullName = localStorage.getItem("aia-preview-name") || metaName || "Student athlete"; email = auth.user?.email || "";
    let localProfile = {};
    try { localProfile = JSON.parse(localStorage.getItem("aia-student-profile:" + (auth.user?.id || "guest")) || "{}"); } catch (_) {}
    profile = { nickname: localStorage.getItem("aia-preview-nickname") || "", grade_house: localStorage.getItem("aia-preview-house") || "", preferred_position: localStorage.getItem("aia-preview-pos") || "", bio: localStorage.getItem("aia-preview-bio") || "", ...localProfile };
    fullName = profile.full_name || fullName;
    registrations = []; savedPlan = null; workouts = [];
    const data = exerciseData(); savedPlan = data.plan || null; workouts = Array.isArray(data.workouts) ? data.workouts : [];
    if (auth.client && auth.user) {
      const [profileResult, registrationResult, announcementsResult, sessionsResult] = await Promise.all([
        auth.client.from("student_profiles").select("*").eq("user_id", auth.user.id).maybeSingle(),
        auth.client.from("sport_registrations").select("*").eq("user_id", auth.user.id).order("created_at", { ascending: false }),
        auth.client.from("coach_announcements").select("*").order("publish_date", { ascending: false }).limit(30),
        auth.client.from("coach_sessions").select("*").order("session_date", { ascending: true }).limit(30)
      ]);
      profileSyncError = profileResult.error?.message || "";
      if (profileResult.data) { profile = { ...profile, ...profileResult.data }; fullName = profileResult.data.full_name || fullName; }
      registrations = registrationResult.data || [];
      const sportIds = registrations.filter((r) => String(r.status).toLowerCase() === "approved").map((r) => r.sport_id);
      sharedCoachAnnouncements = (announcementsResult.data || []).filter((item) => item.audience === "all" || sportIds.includes(item.audience));
      sharedCoachSessions = sessionsResult.data || [];
    }
    setupStudentNavigation();
    setIdentity();
    const root = document.getElementById("student-page-content"); if (!root) return;
    if (PAGE === "sports") renderSports(); else if (PAGE === "schedule") renderSchedule(); else if (PAGE === "progress") renderProgress(); else if (PAGE === "profile") renderProfile(); else renderOverview();
    if (PAGE === "profile" && profileSyncError) {
      const note = document.getElementById("profile-feedback");
      if (note) { note.innerHTML = 'Your saved details are shown from this device. To sync them to your account, run the <a href="student-profile-schema.sql" download>student profile setup file</a> once in your Supabase SQL Editor.'; note.classList.add("sync-warning"); }
    }
  }
  whenAuthReady(init);
})();


