(function () {
  "use strict";

  function safe(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function initialsFrom(name) {
    const parts = String(name || "A").trim().split(/\s+/);
    return (parts[0]?.[0] || "A").toUpperCase() + (parts[1]?.[0] || "").toUpperCase();
  }

  function readSavedTheme() {
    try {
      return localStorage.getItem("aia-theme") || localStorage.getItem("aiahub-theme") || "";
    } catch (_) {
      return "";
    }
  }

  function updateThemeLabels() {
    document.querySelectorAll(".theme-toggle").forEach(function (button) {
      const nextTheme = document.body.dataset.theme === "dark" ? "light" : "dark";
      const label = "Switch to " + nextTheme + " mode";
      button.setAttribute("aria-label", label);
      button.setAttribute("title", label);
    });
  }

  function setTheme(theme, persist) {
    if (theme !== "light" && theme !== "dark") return;
    document.body.dataset.theme = theme;
    updateThemeLabels();
    if (persist) {
      try {
        localStorage.setItem("aia-theme", theme);
        localStorage.removeItem("aiahub-theme");
      } catch (_) {}
    }
  }

  function setupChrome() {
    const themeBtn = document.querySelector(".theme-toggle");
    const menuBtn = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".main-nav");
    const saved = readSavedTheme();
    setTheme(saved === "light" || saved === "dark" ? saved : (document.body.dataset.theme || "dark"), false);

    if (themeBtn && !themeBtn.dataset.aiaThemeHandler) {
      themeBtn.dataset.aiaThemeHandler = "true";
      themeBtn.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopImmediatePropagation();
        setTheme(document.body.dataset.theme === "dark" ? "light" : "dark", true);
      }, true);
    }

    if (menuBtn && nav) {
      menuBtn.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopImmediatePropagation();
        const open = menuBtn.getAttribute("aria-expanded") !== "true";
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
        nav.classList.toggle("open", open);
      }, true);
      nav.querySelectorAll("a").forEach(function (link) {
        link.addEventListener("click", function () {
          menuBtn.setAttribute("aria-expanded", "false");
          menuBtn.setAttribute("aria-label", "Open navigation");
          nav.classList.remove("open");
        });
      });
    }

    document.querySelectorAll("[data-aia-logout]").forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        const finishLogout = async function (auth) {
          try {
            if (auth && auth.client) await auth.client.auth.signOut();
          } catch (_) {}
          window.location.href = "login.html";
        };
        if (window.AIA_AUTH) finishLogout(window.AIA_AUTH);
        else whenAuthReady(finishLogout);
      });
    });
  }

  window.addEventListener("storage", function (event) {
    if (event.key === "aia-theme" || event.key === "aiahub-theme") {
      const saved = readSavedTheme();
      setTheme(saved === "light" ? "light" : "dark", false);
    }
  });

  function whenAuthReady(callback) {
    if (window.AIA_AUTH) {
      callback(window.AIA_AUTH);
    } else {
      document.addEventListener("aia:auth-ready", function (event) {
        callback(event.detail);
      });
    }
  }

  document.addEventListener("DOMContentLoaded", setupChrome);
  window.AIA_PORTAL = { safe: safe, initialsFrom: initialsFrom, whenAuthReady: whenAuthReady, setTheme: setTheme };
})();
