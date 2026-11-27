(function () {
  "use strict";

  const ALL_SPORTS = [
    { id: "football", name: "Football", tag: "Team · Pitch", motto: "Move together. Make every moment count." },
    { id: "basketball", name: "Basketball", tag: "Team · Court", motto: "Own the court. Rise as a team." },
    { id: "table-tennis", name: "Table Tennis", tag: "Singles & Doubles", motto: "Quick hands. Clear focus." },
    { id: "volleyball", name: "Volleyball", tag: "Team · Court", motto: "Rise as one. Play every point." },
    { id: "netball", name: "Netball", tag: "Team · Court", motto: "Move together. Make every pass count." },
    { id: "swimming", name: "Swimming", tag: "Lanes · Medley", motto: "Find your rhythm. Go the distance." },
    { id: "chess", name: "Chess", tag: "Boards · Strategy", motto: "Think a move ahead. Keep learning." }
  ];

  const UPCOMING_EVENTS = [
    { day: "TUES", date: "24 NOV", title: "Tuesday Morning Aerobics", meta: "School track · 6:40 AM", sport: "Athletics" },
    { day: "WED", date: "25 NOV", title: "Asifiwe vs. Galaxy FC", meta: "Ruth Gardens · 4:15 PM", sport: "Football" },
    { day: "WED", date: "25 NOV", title: "Jn Boys vs. Jn Girls Showcase", meta: "Main Pitch · 4:00 PM", sport: "Matchday" },
    { day: "FRI", date: "27 NOV", title: "Inter-House Court & Swim Trials", meta: "Sports Complex · 3:30 PM", sport: "Multi-Sport" }
  ];

  const SPORT_ROUTINES = {
    football: {
      focus: "Agility, Sprint Stamina & Lower-Body Power",
      drills: [
        "15 min interval shuttle sprints (30s sprint / 30s jog)",
        "4 × 12 Bulgarian split squats + calf raises",
        "10 min cone dribbling & quick-change footwork",
        "3 × 45s core planks & hamstring stretches"
      ]
    },
    basketball: {
      focus: "Vertical Jump, Lateral Quickness & Core Stability",
      drills: [
        "4 × 10 box jumps or tuck jumps",
        "3 × 15 defensive slide drills (baseline to free-throw line)",
        "3 × 15 push-ups + medicine-ball chest passes",
        "10 min jump-rope conditioning"
      ]
    },
    swimming: {
      focus: "Shoulder Endurance, Core Rotation & Lung Capacity",
      drills: [
        "3 × 15 scapular pull-ups & resistance-band strokes",
        "4 × 40s flutter kicks & hollow-body holds",
        "3 × 12 dumbbell rows + thoracic mobility",
        "12 min steady aerobic cardio pace"
      ]
    },
    volleyball: {
      focus: "Explosive Approach Jump & Shoulder Stability",
      drills: [
        "4 × 8 approach jump touches",
        "3 × 12 lunges + single-leg balance holds",
        "3 × 15 band external rotations & overhead presses",
        "10 min lateral shuffle & dive recovery drills"
      ]
    },
    netball: {
      focus: "Court Acceleration, Landing Control & Passing Crispness",
      drills: [
        "4 × 20m explosive first-step sprints",
        "3 × 10 single-leg hop-and-stick landing drills",
        "3 × 15 wall chest-pass speed sets",
        "10 min dynamic hip & ankle mobility"
      ]
    },
    "table-tennis": {
      focus: "Reflex Speed, Forearm Endurance & Split-Step Footwork",
      drills: [
        "4 × 45s shadow footwork (side-to-side split steps)",
        "3 × 20 wrist curls & forearm grip squeezes",
        "3 × 30s reaction ball drops",
        "10 min light skipping & shoulder mobility"
      ]
    },
    chess: {
      focus: "Mental Stamina, Posture & Stress Recovery",
      drills: [
        "20 min brisk walk or light aerobic jog (boosts focus)",
        "3 × 45s posture-reset planks & bird-dogs",
        "5 min box breathing (4s inhale · 4s hold · 4s exhale)",
        "Neck, wrist & upper-back mobility routine"
      ]
    },
    general: {
      focus: "All-Round School Athlete Conditioning",
      drills: [
        "12 min tempo run or jump-rope warm-up",
        "3 × 12 squats, push-ups & reverse lunges",
        "3 × 45s plank holds",
        "8 min full-body flexibility stretch"
      ]
    }
  };

  const DEFAULT_ANNOUNCEMENTS = [
    {
      tag: "Pinned · Sports Desk",
      date: "Open Now",
      title: "Sports League Sign-Ups Are Live",
      body: "Choose any sport category below to register directly—your coach will review and place you into a squad."
    },
    {
      tag: "Exercise & Fitness",
      date: "Updated",
      title: "Personalized Workout Plans on the Exercise Page",
      body: "Visit the Exercise page to enter your height, weight, and goal, then track your progress and advancement right here."
    },
    {
      tag: "Squad Notice",
      date: "This Week",
      title: "Matchday & Training Attendance Tracking",
      body: "Arrive 15 minutes before practice for warm-up and digital attendance check-in."
    }
  ];

  function safe(val) {
    return String(val == null ? "" : val).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function initialsFrom(name) {
    const parts = String(name || "A").trim().split(/\s+/);
    return (parts[0]?.[0] || "A").toUpperCase() + (parts[1]?.[0] || "").toUpperCase();
  }

  async function initStudentPortal(auth) {
    const root = document.getElementById("student-dashboard");
    if (!root) return;

    const client = auth?.client;
    const user = auth?.user;

    let fullName = user?.user_metadata?.full_name || "Student Athlete";
    let email = user?.email || "student@school.org";
    let profile = {
      nickname: localStorage.getItem("aia-preview-nickname") || "",
      grade_house: localStorage.getItem("aia-preview-house") || "Senior · House Blue",
      preferred_position: localStorage.getItem("aia-preview-pos") || "All-rounder",
      bio: localStorage.getItem("aia-preview-bio") || "",
      weight_kg: Number(localStorage.getItem("aia-preview-weight")) || "",
      height_cm: Number(localStorage.getItem("aia-preview-height")) || "",
      fitness_goal: localStorage.getItem("aia-preview-goal") || "stamina",
      workouts_completed: Number(localStorage.getItem("aia-preview-workouts")) || 0
    };
    let registrations = [];

    if (client && user) {
      const [{ data: profRow }, { data: regRows }] = await Promise.all([
        client.from("student_profiles").select("*").eq("user_id", user.id).maybeSingle(),
        client.from("sport_registrations").select("*").eq("user_id", user.id).order("created_at", { ascending: false })
      ]);
      if (profRow) {
        fullName = profRow.full_name || fullName;
        profile = {
          nickname: profRow.nickname || "",
          grade_house: profRow.grade_house || "",
          preferred_position: profRow.preferred_position || "",
          bio: profRow.bio || "",
          weight_kg: profRow.weight_kg ?? "",
          height_cm: profRow.height_cm ?? "",
          fitness_goal: profRow.fitness_goal || "stamina",
          workouts_completed: Number(profRow.workouts_completed || 0)
        };
      }
      registrations = regRows || [];
    }

    function applyHeaderIdentity() {
      const displayName = profile.nickname ? `${fullName} (“${profile.nickname}”)` : fullName;
      const nameEl = document.getElementById("student-display-name");
      const metaEl = document.getElementById("student-meta-line");
      const avatarEl = document.getElementById("student-avatar");
      if (nameEl) nameEl.textContent = displayName;
      if (metaEl) {
        const bits = [email, profile.grade_house, profile.preferred_position].filter(Boolean);
        metaEl.textContent = bits.join(" · ");
      }
      if (avatarEl) avatarEl.textContent = initialsFrom(profile.nickname || fullName);
    }

    function renderAnnouncements() {
      const feedEl = document.getElementById("student-announcements-feed");
      if (!feedEl) return;
      feedEl.innerHTML = DEFAULT_ANNOUNCEMENTS.map(function (item) {
        return (
          '<article class="notice-card">' +
          '<div class="notice-card-top"><span class="notice-tag">' + safe(item.tag) + '</span><time>' + safe(item.date) + '</time></div>' +
          '<strong>' + safe(item.title) + '</strong>' +
          '<p>' + safe(item.body) + '</p>' +
          '</article>'
        );
      }).join("");
    }

    function renderEvents() {
      const eventsEl = document.getElementById("dashboard-events-list");
      if (!eventsEl) return;
      eventsEl.innerHTML = UPCOMING_EVENTS.map(function (ev) {
        return (
          '<article class="dash-event-item">' +
          '<div class="dash-event-date">' + safe(ev.day) + '<br>' + safe(ev.date) + '</div>' +
          '<div class="dash-event-info"><strong>' + safe(ev.title) + '</strong><small>' + safe(ev.meta) + '</small></div>' +
          '<span class="notice-tag">' + safe(ev.sport) + '</span>' +
          '</article>'
        );
      }).join("");
    }

    function renderExerciseEngine() {
      const savedPlan = JSON.parse(localStorage.getItem("aia-exercise-plan") || "null");
      const primarySport = savedPlan?.sportId || registrations[0]?.sport_id || "general";
      const primarySportName = savedPlan?.sportName || registrations[0]?.sport_name || "General School Athletics";
      const plan = SPORT_ROUTINES[primarySport] || SPORT_ROUTINES.general;

      const w = Number(profile.weight_kg || savedPlan?.weightKg);
      const h = Number(profile.height_cm || savedPlan?.heightCm);
      const bmiText = w > 0 && h > 0 ? (w / ((h / 100) * (h / 100))).toFixed(1) + " BMI" : "No metrics yet";

      const titleEl = document.getElementById("routine-sport-title");
      const badgeEl = document.getElementById("routine-bmi-badge");
      const focusEl = document.getElementById("routine-focus-text");
      const listEl = document.getElementById("routine-drills-list");
      const kpiWorkouts = document.getElementById("kpi-workouts-count");
      const progressBar = document.getElementById("exercise-weekly-bar");
      const progressLabel = document.getElementById("exercise-weekly-label");
      const advLabel = document.getElementById("exercise-advancement-label");
      const advBar = document.getElementById("exercise-advancement-bar");

      if (titleEl) titleEl.textContent = primarySportName + " Routine";
      if (badgeEl) badgeEl.textContent = bmiText;
      if (focusEl) focusEl.textContent = "Focus: " + (savedPlan?.focus || plan.focus);

      const drills = savedPlan?.drills?.length ? savedPlan.drills : plan.drills;
      if (listEl) {
        listEl.innerHTML = drills.map((d) => "<li>" + safe(d) + "</li>").join("");
      }

      const completed = Number(profile.workouts_completed || 0);
      const weeklyTarget = 5;
      const weeklyDone = completed === 0 ? 0 : (completed % weeklyTarget === 0 ? weeklyTarget : completed % weeklyTarget);
      const pct = Math.round((weeklyDone / weeklyTarget) * 100);

      let tier = "Level 1 · Starter";
      let tierPct = 20;
      if (completed >= 15) { tier = "Level 4 · Elite"; tierPct = 100; }
      else if (completed >= 10) { tier = "Level 3 · Match-Ready"; tierPct = 75; }
      else if (completed >= 5) { tier = "Level 2 · Developing"; tierPct = 50; }

      if (kpiWorkouts) kpiWorkouts.textContent = String(completed);
      if (progressLabel) progressLabel.textContent = weeklyDone + " / " + weeklyTarget + " sessions (" + pct + "%)";
      if (progressBar) progressBar.style.width = pct + "%";
      if (advLabel) advLabel.textContent = tier + " (" + completed + " total)";
      if (advBar) advBar.style.width = tierPct + "%";
    }

    function renderRegistrations() {
      const listEl = document.getElementById("my-registrations-list");
      const quickEl = document.getElementById("quick-register-grid");
      const countEl = document.getElementById("kpi-sports-count");
      if (countEl) countEl.textContent = String(registrations.length);

      if (listEl) {
        if (!registrations.length) {
          listEl.innerHTML =
            '<div class="sport-reg-item"><div><strong>No sports joined yet</strong><small>Browse the 8 sport categories below to inspect squads or register in 1 click.</small></div></div>';
        } else {
          listEl.innerHTML = registrations
            .map(function (reg) {
              const status = String(reg.status || "pending").toLowerCase();
              const dateStr = reg.created_at ? new Date(reg.created_at).toLocaleDateString() : "Recently";
              return (
                '<div class="sport-reg-item">' +
                '<div><strong>' + safe(reg.sport_name) + '</strong><small>Requested ' + safe(dateStr) + ' · <a href="' + safe(reg.sport_id) + '.html">Open squad &amp; stats ↗</a></small></div>' +
                '<span class="status-pill ' + safe(status) + '">' + safe(status) + '</span>' +
                '</div>'
              );
            })
            .join("");
        }
      }

      if (quickEl) {
        const joinedIds = new Set(registrations.map((r) => r.sport_id));
        quickEl.innerHTML = ALL_SPORTS.map(function (sport) {
          const already = joinedIds.has(sport.id);
          return (
            '<article class="dash-sport-card">' +
            '<div>' +
            '<div class="dash-sport-card-top"><strong>' + safe(sport.name) + '</strong><span class="notice-tag">' + safe(sport.tag) + '</span></div>' +
            '<p>' + safe(sport.motto) + '</p>' +
            '</div>' +
            '<div class="dash-sport-actions">' +
            '<a class="dash-sport-view" href="' + safe(sport.id) + '.html">Details ↗</a>' +
            '<button type="button" class="dash-sport-join" data-register-sport="' + safe(sport.id) + '" data-sport-name="' + safe(sport.name) + '"' + (already ? " disabled" : "") + '>' +
            (already ? "Joined ✓" : "Register") +
            '</button>' +
            '</div>' +
            '</article>'
          );
        }).join("");

        quickEl.querySelectorAll("[data-register-sport]").forEach(function (btn) {
          btn.addEventListener("click", async function () {
            const sportId = btn.dataset.registerSport;
            const sportName = btn.dataset.sportName;
            if (!client || !user) {
              window.location.href = "auth.html?mode=login&next=student.html";
              return;
            }
            btn.disabled = true;
            const { data, error } = await client
              .from("sport_registrations")
              .insert({
                user_id: user.id,
                sport_id: sportId,
                sport_name: sportName,
                full_name: fullName,
                email: email,
                status: "pending"
              })
              .select()
              .single();

            if (!error && data) {
              registrations.unshift(data);
              renderRegistrations();
              renderExerciseEngine();
            } else {
              btn.disabled = false;
            }
          });
        });
      }
    }

    const logWorkoutBtn = document.getElementById("log-workout-btn");
    if (logWorkoutBtn) {
      logWorkoutBtn.addEventListener("click", async function () {
        profile.workouts_completed = Number(profile.workouts_completed || 0) + 1;
        renderExerciseEngine();

        if (!client || !user) {
          localStorage.setItem("aia-preview-workouts", String(profile.workouts_completed));
          return;
        }

        await client.from("student_profiles").upsert({
          user_id: user.id,
          full_name: fullName,
          workouts_completed: profile.workouts_completed,
          updated_at: new Date().toISOString()
        });
      });
    }

    const form = document.getElementById("student-profile-form");
    const feedback = document.getElementById("profile-feedback");
    if (form) {
      form.fullName.value = fullName;
      form.nickname.value = profile.nickname;
      form.gradeHouse.value = profile.grade_house;
      form.preferredPosition.value = profile.preferred_position;
      form.bio.value = profile.bio;

      form.addEventListener("submit", async function (e) {
        e.preventDefault();
        fullName = form.fullName.value.trim() || fullName;
        profile.nickname = form.nickname.value.trim();
        profile.grade_house = form.gradeHouse.value.trim();
        profile.preferred_position = form.preferredPosition.value.trim();
        profile.bio = form.bio.value.trim();

        if (!client || !user) {
          localStorage.setItem("aia-preview-nickname", profile.nickname);
          localStorage.setItem("aia-preview-house", profile.grade_house);
          localStorage.setItem("aia-preview-pos", profile.preferred_position);
          localStorage.setItem("aia-preview-bio", profile.bio);
          applyHeaderIdentity();
          if (feedback) {
            feedback.textContent = "Preview saved locally. Sign in to sync with your Supabase account.";
            feedback.className = "form-feedback ok";
          }
          return;
        }

        const saveBtn = form.querySelector('button[type="submit"]');
        saveBtn.disabled = true;
        if (feedback) {
          feedback.textContent = "Saving changes…";
          feedback.className = "form-feedback";
        }

        const { error } = await client.from("student_profiles").upsert({
          user_id: user.id,
          full_name: fullName,
          nickname: profile.nickname,
          grade_house: profile.grade_house,
          preferred_position: profile.preferred_position,
          bio: profile.bio,
          updated_at: new Date().toISOString()
        });

        saveBtn.disabled = false;
        if (error) {
          if (feedback) {
            feedback.textContent = error.message || "Could not save profile.";
            feedback.className = "form-feedback err";
          }
          return;
        }

        applyHeaderIdentity();
        if (feedback) {
          feedback.textContent = "Profile updated!";
          feedback.className = "form-feedback ok";
        }
      });
    }

    applyHeaderIdentity();
    renderAnnouncements();
    renderEvents();
    renderRegistrations();
    renderExerciseEngine();
  }

  document.addEventListener("DOMContentLoaded", function () {
    if (window.AIA_AUTH) {
      initStudentPortal(window.AIA_AUTH);
    } else {
      document.addEventListener("aia:auth-ready", function (e) {
        initStudentPortal(e.detail);
      });
    }
  });
})();
