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
        if (link.getAttribute("aria-busy") === "true") return;
        link.setAttribute("aria-busy", "true");
        if ("disabled" in link) link.disabled = true;
        const finishLogout = async function (auth) {
          try {
            const client = auth?.client || window.AIA_AUTH?.client;
            if (client) {
              const { error } = await client.auth.signOut({ scope: "local" });
              if (error) throw error;
            }
            window.location.replace("login.html");
          } catch (error) {
            const feedback = document.getElementById("admin-feedback") ||
              document.getElementById("admin-profile-feedback");
            const message = "Could not log out. Please try again. " + (error?.message || "");
            if (feedback) feedback.textContent = message;
            else window.alert(message);
            link.removeAttribute("aria-busy");
            if ("disabled" in link) link.disabled = false;
          }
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

  let heicConverterPromise = null;

  function loadHeicConverter() {
    if (typeof window.heic2any === "function") return Promise.resolve(window.heic2any);
    if (!heicConverterPromise) {
      heicConverterPromise = new Promise(function (resolve, reject) {
        const script = document.createElement("script");
        script.src = "https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js";
        script.async = true;
        script.onload = function () {
          if (typeof window.heic2any === "function") resolve(window.heic2any);
          else {
            heicConverterPromise = null;
            reject(new Error("Could not load HEIC photo support. Try saving the photo as JPG and uploading it again."));
          }
        };
        script.onerror = function () {
          heicConverterPromise = null;
          reject(new Error("Could not load HEIC photo support. Check your internet connection and try again."));
        };
        document.head.appendChild(script);
      });
    }
    return heicConverterPromise;
  }

  async function toBrowserReadablePhoto(file) {
    const isHeic = /heic|heif/i.test(file.type || "") || /\.(heic|heif)$/i.test(file.name || "");
    if (!isHeic) return file;
    const convert = await loadHeicConverter();
    const converted = await convert({ blob: file, toType: "image/jpeg", quality: 0.9 });
    return Array.isArray(converted) ? converted[0] : converted;
  }

  function prepareProfilePhoto(file, options) {
    const settings = Object.assign({ size: 512, square: false, quality: 0.86 }, options || {});

    function photoError() {
      return new Error("This image format could not be opened by your browser. If it is a HEIC or HEIF photo, save it as JPG, PNG, or WebP and try again.");
    }

    function blobAsDataUrl(blob) {
      return new Promise(function (resolve, reject) {
        const reader = new FileReader();
        reader.onload = function () { resolve(reader.result); };
        reader.onerror = function () { reject(new Error("Could not prepare the photo for saving.")); };
        reader.readAsDataURL(blob);
      });
    }

    function renderSource(source, width, height, cleanup) {
      return new Promise(function (resolve, reject) {
        if (!width || !height) {
          cleanup();
          reject(photoError());
          return;
        }

        const canvas = document.createElement("canvas");
        if (settings.square) {
          canvas.width = settings.size;
          canvas.height = settings.size;
        } else {
          const scale = Math.min(1, settings.size / Math.max(width, height));
          canvas.width = Math.max(1, Math.round(width * scale));
          canvas.height = Math.max(1, Math.round(height * scale));
        }

        const context = canvas.getContext("2d");
        if (!context) {
          cleanup();
          reject(new Error("Could not prepare the photo."));
          return;
        }

        try {
          context.fillStyle = "#ffffff";
          context.fillRect(0, 0, canvas.width, canvas.height);
          if (settings.square) {
            const scale = Math.max(canvas.width / width, canvas.height / height);
            const drawnWidth = width * scale;
            const drawnHeight = height * scale;
            context.drawImage(source, (canvas.width - drawnWidth) / 2, (canvas.height - drawnHeight) / 2, drawnWidth, drawnHeight);
          } else {
            context.drawImage(source, 0, 0, canvas.width, canvas.height);
          }
        } catch (error) {
          cleanup();
          reject(new Error("Could not prepare the photo. Try a JPG, PNG, or WebP image."));
          return;
        }

        cleanup();
        canvas.toBlob(async function (blob) {
          if (!blob) {
            reject(new Error("Could not prepare the photo."));
            return;
          }
          try {
            resolve({ blob: blob, dataUrl: await blobAsDataUrl(blob) });
          } catch (error) {
            reject(error);
          }
        }, "image/jpeg", settings.quality);
      });
    }

    return (async function () {
      const imageExtension = /\.(jpe?g|png|webp|gif|bmp|avif|heic|heif|tiff?)$/i.test(file && file.name || "");
      if (!file || (!(file.type || "").startsWith("image/") && !imageExtension)) {
        throw new Error("Choose an image file such as JPG, PNG, or WebP.");
      }

      let sourceFile;
      try {
        sourceFile = await toBrowserReadablePhoto(file);
      } catch (error) {
        if (error && error.message && error.message.indexOf("HEIC photo support") >= 0) throw error;
        throw photoError();
      }

      if (typeof createImageBitmap === "function") {
        try {
          const bitmap = await createImageBitmap(sourceFile, { imageOrientation: "from-image" });
          return await renderSource(bitmap, bitmap.width, bitmap.height, function () { bitmap.close(); });
        } catch (_) {
          // Fall back to the browser's image element decoder for formats that need it.
        }
      }

      const objectUrl = URL.createObjectURL(sourceFile);
      try {
        const image = await new Promise(function (resolve, reject) {
          const element = new Image();
          element.onload = function () { resolve(element); };
          element.onerror = function () { reject(photoError()); };
          element.src = objectUrl;
        });
        return await renderSource(image, image.naturalWidth, image.naturalHeight, function () { URL.revokeObjectURL(objectUrl); });
      } catch (_) {
        URL.revokeObjectURL(objectUrl);
        throw photoError();
      }
    })();
  }

  document.addEventListener("DOMContentLoaded", setupChrome);
  window.AIA_PORTAL = { safe: safe, initialsFrom: initialsFrom, whenAuthReady: whenAuthReady, setTheme: setTheme, prepareProfilePhoto: prepareProfilePhoto };
})();
