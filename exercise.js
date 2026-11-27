/*
 * AIA Hub Exercise page
 * Builds a local, rules-based routine from the athlete's sport and preferences.
 * Progress is stored by signed-in user ID in this browser. Profile measurements
 * sync to the existing student_profiles fields when the Supabase client is ready.
 * No external AI service is connected by this version.
 */
(function () {
  "use strict";

  const SPORT_LABELS = {
    football: "Football", basketball: "Basketball", "table-tennis": "Table tennis",
    volleyball: "Volleyball", netball: "Netball", swimming: "Swimming"
  };

  const SPORT_FOCUS = {
    football: "Agility, ball control and repeat effort",
    basketball: "Court movement, jumping mechanics and control",
    "table-tennis": "Footwork, reaction speed and shoulder mobility",
    volleyball: "Landing control, court movement and shoulder stability",
    netball: "Acceleration, balance and controlled changes of direction",
    swimming: "Shoulder mobility, body control and steady conditioning",
  };

  const SPORT_MOVES = {
    football: ["Easy ball touches and short passing", "Cone dribbles or quick-feet steps", "Short shuttle runs with full recovery", "Bodyweight split squats and calf raises"],
    basketball: ["Stationary ball handling and chest passes", "Defensive slides between two markers", "Low jump-and-stick landings", "Bodyweight squats and side planks"],
    "table-tennis": ["Ready-position footwork shadowing", "Forehand and backhand shadow swings", "Short reaction catches with a partner", "Wrist, forearm and shoulder mobility"],
    volleyball: ["Passing platform footwork", "Approach steps without jumping", "Low block steps and controlled landings", "Band-free shoulder and upper-back mobility"],
    netball: ["Passing and receiving on the move", "Short acceleration and controlled stops", "Single-leg balance with a soft landing", "Footwork patterns and shoulder mobility"],
    swimming: ["Easy pool warm-up or brisk walk if no pool is available", "Front-crawl arm pattern with a light band or no equipment", "Flutter kicks or dead-bug core movement", "Shoulder and ankle mobility"],
  };

  const GOALS = {
    "all-round": "Balanced movement and general conditioning",
    stamina: "Steady effort and repeatable movement",
    strength: "Controlled bodyweight strength and stability",
    speed: "Quick, clean movement with generous recovery",
    mobility: "Range of motion, balance and smooth control"
  };

  const LEVEL_ADJUSTMENT = {
    beginner: "Use the easy version and take a full rest between rounds.",
    steady: "Keep a steady pace and rest until your breathing feels comfortable.",
    experienced: "Add one extra round only if every repetition stays controlled."
  };

  const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const today = new Date();
  const dateKey = (date) => date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" + String(date.getDate()).padStart(2, "0");
  let auth = { user: null, client: null };
  let profile = null;
  let storageKey = "aia-exercise-profile:guest";
  let plan = null;

  function readSaved() {
    try { return JSON.parse(localStorage.getItem(storageKey) || "{}"); }
    catch (_) { return {}; }
  }

  function saveSaved() {
    localStorage.setItem(storageKey, JSON.stringify(profile));
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  }

  function makeSchedule(days, minutes) {
    const count = Math.max(2, Math.min(5, Number(days) || 3));
    const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const offsets = count === 2 ? [1, 4] : count === 3 ? [1, 3, 6] : count === 4 ? [1, 3, 5, 6] : [1, 2, 4, 5, 6];
    return offsets.map((offset, i) => ({ day: weekdays[offset], title: ["Skill & movement", "Strength & control", "Stamina & recovery", "Sport practice", "Mobility & rhythm"][i % 5], minutes: Number(minutes) || 30 }));
  }

  function buildRoutine(data) {
    const sport = SPORT_LABELS[data.sport] ? data.sport : "football";
    const level = LEVEL_ADJUSTMENT[data.level] ? data.level : "beginner";
    const minutes = Number(data.minutes) || 30;
    const baseMoves = SPORT_MOVES[sport];
    const moves = [
      "Warm up · 5 minutes of easy movement and joint circles.",
      "Skill block · " + baseMoves[0] + ". Keep the movement light and controlled.",
      "Main block · " + baseMoves[data.goal === "speed" ? 1 : 2] + ". Work for short rounds with a comfortable rest.",
      "Strength & balance · " + baseMoves[3] + ". Use a version that feels steady.",
      "Cool down · 4 minutes of relaxed walking and gentle stretches."
    ];
    if (data.goal === "strength") moves[2] = "Main block · " + baseMoves[3] + ". Choose a comfortable range and move with control.";
    if (data.goal === "mobility") moves[2] = "Main block · " + baseMoves[3] + ". Move slowly, breathe easily and pause at a comfortable range.";
    return {
      sport,
      sportName: SPORT_LABELS[sport],
      focus: SPORT_FOCUS[sport] + " · " + GOALS[data.goal],
      levelNote: LEVEL_ADJUSTMENT[level],
      minutes,
      days: Number(data.days) || 3,
      moves,
      adjustment: data.limitations.trim(),
      schedule: makeSchedule(data.days, minutes),
      updatedAt: new Date().toISOString()
    };
  }

  function weekDates() {
    const now = new Date();
    const mondayOffset = (now.getDay() + 6) % 7;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - mondayOffset);
    return Array.from({ length: 7 }, (_, index) => new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + index));
  }

  function currentStreak(workouts) {
    const marks = new Set((workouts || []).map((item) => item.date));
    let cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (!marks.has(dateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
    let streak = 0;
    while (marks.has(dateKey(cursor)) && streak < 365) { streak += 1; cursor.setDate(cursor.getDate() - 1); }
    return streak;
  }

  function totalSessions() {
    return Math.max((profile.workouts || []).length, Number(profile.profileWorkoutCount || 0));
  }

  function renderOverview() {
    const workouts = profile.workouts || [];
    const dates = weekDates();
    const weekKeys = new Set(dates.map(dateKey));
    const weeklyCount = workouts.filter((item) => weekKeys.has(item.date)).length;
    const target = Number(profile.days) || 3;
    const percent = Math.min(100, Math.round((weeklyCount / target) * 100));
    const weekStrip = document.getElementById("week-strip");
    weekStrip.innerHTML = dates.map((date) => {
      const key = dateKey(date);
      const isToday = key === dateKey(today);
      const done = workouts.some((item) => item.date === key);
      return '<span class="week-day' + (isToday ? " is-today" : "") + (done ? " has-session" : "") + '"><b>' + date.getDate() + '</b>' + DAYS[date.getDay()] + '</span>';
    }).join("");

    const activity = document.getElementById("activity-chart");
    activity.innerHTML = dates.map((date) => {
      const key = dateKey(date);
      const count = workouts.filter((item) => item.date === key).length;
      const height = Math.min(100, Math.max(9, count * 70)) + "%";
      return '<div class="activity-day' + (key === dateKey(today) ? " is-today" : "") + (count ? " has-session" : "") + '"><span class="activity-bar" style="--bar-height:' + height + '"></span><span>' + DAYS[date.getDay()] + '</span></div>';
    }).join("");
    document.getElementById("weekly-ring").style.setProperty("--ring-value", percent + "%");
    document.getElementById("weekly-percent").textContent = percent + "%";
    document.getElementById("weekly-sessions").textContent = weeklyCount + " / " + target;
    const total = totalSessions();
    document.getElementById("total-sessions").textContent = String(total);
    const tier = total >= 20 ? ["Team ready", 100] : total >= 10 ? ["Building form", 75] : total >= 5 ? ["Finding rhythm", 50] : ["Starter", total * 10];
    document.getElementById("advancement-label").textContent = tier[0] + " · " + Math.min(100, tier[1]) + "%";
    document.getElementById("advancement-fill").style.width = Math.min(100, tier[1]) + "%";
    const streak = currentStreak(workouts);
    document.getElementById("streak-count").textContent = String(streak);
    document.getElementById("streak-note").textContent = streak ? "Nice work. Keep your rhythm going." : "Log a session to start your streak.";
    const marks = new Set(workouts.map((item) => item.date));
    const lastSeven = Array.from({ length: 7 }, (_, i) => { const d = new Date(today); d.setDate(d.getDate() - (6 - i)); return dateKey(d); });
    document.getElementById("streak-dots").innerHTML = lastSeven.map((key) => '<span class="streak-dot' + (marks.has(key) ? " is-done" : "") + (key === dateKey(today) ? " is-today" : "") + '"></span>').join("");
    document.getElementById("schedule-list").innerHTML = plan ? plan.schedule.map((session) => '<div class="schedule-row"><span class="schedule-icon">✦</span><span><strong>' + escapeHtml(session.title) + '</strong><small>' + escapeHtml(plan.sportName) + ' · ' + session.minutes + ' min</small></span><time>' + escapeHtml(session.day) + '</time></div>').join("") : '<p class="empty-state">Build a routine to see your sessions here.</p>';
    document.getElementById("plan-heading").textContent = plan ? plan.sportName + " training week" : "Your training week";
    renderAchievements();
  }

  function renderAchievements() {
    const workouts = profile.workouts || [];
    const streak = currentStreak(workouts);
    const completed = totalSessions();
    const accountCreated = Boolean(auth.user?.created_at);
    const achieved = [accountCreated, Boolean(profile.plan), completed > 0, streak >= 3, completed >= 10];
    const achievements = [
      ["✦", "Profile started", "Your AIA Hub account was created."],
      ["◈", "Plan maker", "Build your first personal routine."],
      ["✓", "First session", "Log your first completed workout."],
      ["↗", "Three-day rhythm", "Keep a three-day training streak."],
      ["★", "Ten sessions", "Log ten workouts in total."]
    ];
    document.getElementById("achievement-list").innerHTML = achievements.map((item, index) => '<div class="achievement-item' + (achieved[index] ? " earned" : "") + '"><span class="achievement-icon">' + item[0] + '</span><span><strong>' + item[1] + '</strong><small>' + item[2] + '</small></span><span class="achievement-status">' + (achieved[index] ? "Earned" : "Locked") + '</span></div>').join("");
    document.getElementById("achievement-count").textContent = achieved.filter(Boolean).length + " earned";
    const createdNote = document.getElementById("profile-created-note");
    createdNote.textContent = accountCreated ? "Account opened " + new Date(auth.user.created_at).toLocaleDateString() + ". Progress is saved to this profile on this device." : "Sign in to connect your milestones to your account. Guest progress stays in this browser.";
  }

  function renderPlan() {
    if (!plan) return;
    document.getElementById("routine-title").textContent = plan.sportName + " · " + plan.minutes + " min";
    document.getElementById("routine-summary").textContent = plan.days + " sessions each week. " + plan.levelNote;
    document.getElementById("routine-focus").innerHTML = "<span>FOCUS</span><strong>" + escapeHtml(plan.focus) + "</strong>";
    const adjustment = plan.adjustment || profile.preferences?.limitations || "";
    const adjustmentBox = document.getElementById("routine-adjustment");
    adjustmentBox.hidden = !adjustment.trim();
    adjustmentBox.innerHTML = adjustment.trim() ? "<span>YOUR NOTE</span><p>" + escapeHtml(adjustment.trim()) + "</p>" : "";
    document.getElementById("routine-steps").innerHTML = plan.moves.map((move) => {
      const cleanMove = String(move).replace(/\s+Plan note:[\s\S]*$/, "");
      const divider = cleanMove.indexOf(" · ");
      const title = divider > -1 ? cleanMove.slice(0, divider) : "Training block";
      const description = divider > -1 ? cleanMove.slice(divider + 3) : cleanMove;
      return "<li><div class=\"routine-step-copy\"><strong>" + escapeHtml(title) + "</strong><p>" + escapeHtml(description) + "</p></div></li>";
    }).join("");
    document.getElementById("plan-duration").textContent = plan.minutes + " min · per session";
    document.getElementById("log-session-button").disabled = false;
    document.getElementById("featured-title").textContent = plan.sportName + " training plan";
    document.getElementById("featured-description").textContent = plan.focus + ". " + plan.days + " sessions a week, made to fit your selected level.";
    renderOverview();
  }

  function readForm() {
    const form = document.getElementById("routine-form");
    const values = new FormData(form);
    return {
      sport: String(values.get("sport") || "football"), age: Number(values.get("age")) || "",
      height: Number(values.get("height")) || "", weight: Number(values.get("weight")) || "",
      level: String(values.get("level") || "beginner"), goal: String(values.get("goal") || "all-round"),
      days: Number(values.get("days")) || 3, minutes: Number(values.get("minutes")) || 30,
      limitations: String(values.get("limitations") || "")
    };
  }

  function loadForm() {
    if (!profile.preferences) return;
    const form = document.getElementById("routine-form");
    Object.entries(profile.preferences).forEach(([name, value]) => { if (form.elements[name]) form.elements[name].value = value; });
  }

  async function syncProfileFields() {
    if (!auth.client || !auth.user || !profile.preferences) return;
    const prefs = profile.preferences;
    try {
      const { error } = await auth.client.from("student_profiles").upsert({
        user_id: auth.user.id,
        full_name: auth.user.user_metadata?.full_name || auth.user.email || "Student Athlete",
        height_cm: Number(prefs.height) || null,
        weight_kg: Number(prefs.weight) || null,
        fitness_goal: prefs.goal || "all-round",
        workouts_completed: totalSessions(),
        updated_at: new Date().toISOString()
      }, { onConflict: "user_id" });
      if (error) throw error;
    } catch (_) {
      document.getElementById("form-feedback").textContent = "Saved on this device. Profile sync is unavailable right now.";
    }
  }

  async function init(detail) {
    auth.user = detail?.user || window.AIA_AUTH?.user || null;
    auth.client = window.AIA_AUTH?.client || null;
    storageKey = "aia-exercise-profile:" + (auth.user?.id || "guest");
    profile = readSaved();
    profile.workouts = Array.isArray(profile.workouts) ? profile.workouts : [];
    profile.preferences = profile.preferences || {};
    if (auth.user && auth.client) {
      try {
        const { data } = await auth.client.from("student_profiles").select("height_cm,weight_kg,fitness_goal,workouts_completed").eq("user_id", auth.user.id).maybeSingle();
        if (data) {
          profile.preferences.height = profile.preferences.height || data.height_cm || "";
          profile.preferences.weight = profile.preferences.weight || data.weight_kg || "";
          profile.preferences.goal = profile.preferences.goal || data.fitness_goal || "all-round";
          profile.profileWorkoutCount = Math.max(Number(profile.profileWorkoutCount || 0), Number(data.workouts_completed || 0));
        }
      } catch (_) { /* Keep locally saved profile when Supabase is unavailable. */ }
    }
    if (profile.plan) plan = profile.plan;
    loadForm();
    renderPlan();
    renderOverview();
  }

  document.addEventListener("DOMContentLoaded", function () {
    const form = document.getElementById("routine-form");
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      const data = readForm();
      profile.preferences = data;
      plan = buildRoutine(data);
      profile.plan = plan;
      saveSaved();
      renderPlan();
      document.getElementById("form-feedback").textContent = "Your plan is ready and saved to this profile on this device.";
      document.getElementById("plan-feedback").textContent = "Made from your sport, goal, level and session preferences.";
      await syncProfileFields();
    });

    document.getElementById("log-session-button").addEventListener("click", function () {
      if (!plan) return;
      const key = dateKey(new Date());
      profile.workouts = Array.isArray(profile.workouts) ? profile.workouts : [];
      profile.profileWorkoutCount = Math.max(Number(profile.profileWorkoutCount || 0), profile.workouts.length) + 1;
      profile.workouts.push({ date: key, sport: plan.sport, minutes: plan.minutes, loggedAt: new Date().toISOString() });
      saveSaved();
      renderOverview();
      document.getElementById("plan-feedback").textContent = "Session logged. Your streak and achievements have been updated.";
      syncProfileFields();
    });

    document.getElementById("audio-button").addEventListener("click", function () {
      if (!plan || !window.speechSynthesis) {
        document.getElementById("plan-feedback").textContent = plan ? "Audio playback is not supported in this browser." : "Build a routine first to hear its summary.";
        return;
      }
      window.speechSynthesis.cancel();
      const text = plan.sportName + " routine. Focus: " + plan.focus + ". " + plan.moves.join(" ");
      window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
      document.getElementById("plan-feedback").textContent = "Reading your routine aloud.";
    });

    init(window.AIA_AUTH || {});
    document.addEventListener("aia:auth-ready", (event) => init(event.detail));
  });
})();
