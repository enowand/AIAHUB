(function () {
  "use strict";

  const config = window.AIA_SUPABASE_CONFIG || {};
  const configReady = Boolean(
    window.supabase &&
    typeof window.supabase.createClient === "function" &&
    config.url &&
    config.publishableKey &&
    !/YOUR_|EXAMPLE|PLACEHOLDER/i.test(String(config.url)) &&
    !/YOUR_|EXAMPLE|PLACEHOLDER/i.test(String(config.publishableKey))
  );
  const client = configReady ? window.supabase.createClient(config.url, config.publishableKey) : null;
  let redirecting = false;
  let pendingConfirmationEmail = "";

  function setResendVisible(visible, email) {
    const button = document.getElementById("resend-confirmation");
    if (email) pendingConfirmationEmail = email;
    if (button) button.hidden = !visible;
  }

  function safeNextUrl() {
    const rawNext = new URLSearchParams(window.location.search).get("next");
    if (!rawNext) return "home.html";
    if (rawNext.startsWith("//") || /^[a-z][a-z\d+.-]*:/i.test(rawNext)) return "home.html";
    try {
      const target = new URL(rawNext, window.location.href);
      if (target.origin !== window.location.origin) return "home.html";
      return target.pathname + target.search + target.hash;
    } catch (_) {
      return "home.html";
    }
  }

  function setStatus(message, isError) {
    const el = document.getElementById("status-message");
    if (!el) return;
    el.textContent = message;
    el.style.color = isError ? "#ff4c75" : "#00a86b";
  }

  function readableAuthError(error) {
    const code = String(error && error.code || "").toLowerCase();
    if (code === "email_address_not_authorized") {
      return "Supabase's built-in email sender only sends to project team addresses. Set up custom SMTP to email other people.";
    }
    if (code === "over_email_send_rate_limit") {
      return "Supabase's email limit has been reached. Wait before retrying, or set up custom SMTP.";
    }
    return error && error.message ? error.message : "The email request failed. Try again later.";
  }

  function completeSignInAndReturn(user) {
    if (!user || redirecting) return;
    redirecting = true;
    setStatus("Signed in. Taking you back to AIA Hub…", false);
    window.setTimeout(function () {
      window.location.href = safeNextUrl();
    }, 250);
  }

  function applyMode(mode) {
    const isSignup = mode === "signup";
    document.body.dataset.authMode = isSignup ? "signup" : "login";
    const loginTab = document.getElementById("login-tab");
    const signupTab = document.getElementById("signup-tab");
    const titleEl = document.getElementById("auth-title");
    const introEl = document.getElementById("form-intro");
    const submitBtn = document.getElementById("submit-button");
    const passwordInput = document.getElementById("password");
    const confirmInput = document.getElementById("confirm-password");

    if (loginTab) {
      loginTab.classList.toggle("active", !isSignup);
      loginTab.setAttribute("aria-selected", String(!isSignup));
    }
    if (signupTab) {
      signupTab.classList.toggle("active", isSignup);
      signupTab.setAttribute("aria-selected", String(isSignup));
    }
    if (titleEl) titleEl.textContent = isSignup ? "Create your account" : "Welcome back";
    if (introEl) {
      introEl.textContent = isSignup
        ? "Create a regular AIA Hub account. You can browse the site and manage your profile."
        : "Log in to keep exploring AIA Hub.";
    }
    if (submitBtn) submitBtn.textContent = isSignup ? "Create account" : "Log in";
    if (passwordInput) passwordInput.setAttribute("autocomplete", isSignup ? "new-password" : "current-password");

    ["name-field", "confirm-password-field"].forEach(function (id) {
      const field = document.getElementById(id);
      if (field) field.hidden = !isSignup;
    });
    if (confirmInput) confirmInput.required = isSignup;
    setResendVisible(isSignup);
    setStatus("", false);
  }

  function setupThemeToggle() {
    const themeBtn = document.querySelector(".theme-toggle");
    const saved = localStorage.getItem("aia-theme");
    if (saved === "light" || saved === "dark") document.body.dataset.theme = saved;
    if (themeBtn) {
      themeBtn.addEventListener("click", function () {
        const next = document.body.dataset.theme === "dark" ? "light" : "dark";
        document.body.dataset.theme = next;
        localStorage.setItem("aia-theme", next);
        themeBtn.setAttribute("aria-label", next === "dark" ? "Switch to light mode" : "Switch to dark mode");
      });
    }
  }

  async function finishProviderCallback() {
    if (!client) {
      setStatus("Supabase is not connected. Check the site configuration.", true);
      return;
    }
    const searchParams = new URLSearchParams(window.location.search);
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const oauthError = searchParams.get("error_description") || searchParams.get("error") ||
      hashParams.get("error_description") || hashParams.get("error");
    if (oauthError) {
      setStatus("Sign-in returned an error: " + oauthError, true);
      return;
    }
    const { data, error } = await client.auth.getSession();
    if (error) {
      setStatus("Could not verify the session: " + error.message, true);
      return;
    }
    if (data && data.session && data.session.user) completeSignInAndReturn(data.session.user);
  }

  function bindAuthUI() {
    setupThemeToggle();
    const params = new URLSearchParams(window.location.search);
    applyMode(params.get("mode") === "signup" ? "signup" : "login");

    document.getElementById("login-tab")?.addEventListener("click", function () { applyMode("login"); });
    document.getElementById("signup-tab")?.addEventListener("click", function () { applyMode("signup"); });

    const form = document.getElementById("auth-form");
    if (form) {
      form.addEventListener("submit", async function (event) {
        event.preventDefault();
        const isSignup = document.body.dataset.authMode === "signup";
        const email = form.querySelector("[name='email']")?.value.trim() || "";
        const password = form.querySelector("[name='password']")?.value || "";
        const fullName = form.querySelector("[name='fullName']")?.value.trim() || "";
        const confirmPassword = form.querySelector("[name='confirmPassword']")?.value || "";

        if (!email || !password) return setStatus("Enter your email address and password.", true);
        if (password.length < 8) return setStatus("Password must be at least 8 characters.", true);
        if (isSignup && !fullName) return setStatus("Enter your name.", true);
        if (isSignup && password !== confirmPassword) return setStatus("Passwords do not match.", true);
        if (!client) return setStatus("Supabase is not connected. Check the site configuration.", true);

        setStatus(isSignup ? "Creating your account…" : "Signing in…", false);
        let result;
        try {
          result = isSignup
            ? await client.auth.signUp({
                email: email,
                password: password,
                options: { data: { full_name: fullName, requested_role: "member" } }
              })
            : await client.auth.signInWithPassword({ email: email, password: password });
        } catch (error) {
          setStatus(error && error.message ? error.message : "The request could not reach Supabase. Try again.", true);
          return;
        }

        if (result.error) {
          const errorCode = String(result.error.code || "").toLowerCase();
          const errorMessage = String(result.error.message || "").toLowerCase();
          if (isSignup && (
            errorCode === "email_exists" ||
            errorCode === "user_already_exists" ||
            errorMessage.includes("already registered") ||
            errorMessage.includes("already exists")
          )) {
            setResendVisible(true, email);
          }
          setStatus(readableAuthError(result.error), true);
          return;
        }
        if (result.data && result.data.session && result.data.session.user) {
          completeSignInAndReturn(result.data.session.user);
        } else if (isSignup) {
          setResendVisible(true, email);
          setStatus("Signup was accepted. Check your inbox and spam folder for the confirmation email. If it does not arrive, use Resend confirmation email.", false);
        } else {
          setStatus("You're signed in. Returning to AIA Hub…", false);
        }
      });
    }

    const resendButton = document.getElementById("resend-confirmation");
    if (resendButton) {
      resendButton.addEventListener("click", async function () {
        const emailInput = form && form.querySelector("[name='email']");
        const email = ((emailInput && emailInput.value.trim()) || pendingConfirmationEmail || "").trim();
        if (!email) return setStatus("Enter the email address you used to create the account.", true);
        if (!client) return setStatus("Supabase is not connected. Check the site configuration.", true);

        resendButton.disabled = true;
        const originalLabel = resendButton.textContent;
        resendButton.textContent = "Sending…";
        try {
          const { error } = await client.auth.resend({ type: "signup", email: email });
          if (error) {
            setStatus(readableAuthError(error), true);
          } else {
            setStatus("Resend requested. Check your inbox and spam folder; delivery depends on the Supabase email settings.", false);
          }
        } catch (error) {
          setStatus("Could not request another confirmation email: " + (error && error.message ? error.message : "Try again later."), true);
        } finally {
          resendButton.disabled = false;
          resendButton.textContent = originalLabel;
        }
      });
    }

    if (client) {
      client.auth.onAuthStateChange(function (event, session) {
        if (event === "SIGNED_IN" && session && session.user) completeSignInAndReturn(session.user);
      });

      document.querySelectorAll("[data-provider]").forEach(function (button) {
        button.addEventListener("click", async function () {
          const provider = button.dataset.provider;
          if (!provider) return;
          setStatus("Redirecting to " + provider + "…", false);
          const redirectTo = window.location.origin + window.location.pathname + window.location.search;
          const result = await client.auth.signInWithOAuth({ provider: provider, options: { redirectTo: redirectTo } });
          if (result.error) setStatus(result.error.message, true);
        });
      });
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    bindAuthUI();
    finishProviderCallback();
  });
})();
