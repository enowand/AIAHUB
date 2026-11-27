(function () {
  "use strict";

  const nameHeading = document.getElementById("account-welcome-name");
  const avatar = document.getElementById("account-avatar");
  const emailLine = document.getElementById("account-email");
  const nameInput = document.getElementById("account-full-name");
  const form = document.getElementById("account-profile-form");
  const feedback = document.getElementById("account-profile-feedback");
  const themeSelect = document.getElementById("account-theme");
  const dashboardLink = document.getElementById("account-dashboard-link");
  const signOutButton = document.getElementById("account-signout");
  const photoInput = document.getElementById("account-photo-input");
  const photoChoose = document.getElementById("account-photo-choose");

  function initials(name) {
    return String(name || "AIA").trim().split(/s+/).slice(0, 2)
      .map(function (part) { return part.charAt(0); }).join("").toUpperCase() || "A";
  }

  function setFeedback(message, isError) {
    feedback.textContent = message || "";
    feedback.classList.toggle("is-error", Boolean(isError));
  }

  function savedLocalAvatar(user) {
    try {
      return user?.id ? localStorage.getItem("aia-student-avatar:" + user.id) || "" : "";
    } catch (_) {
      return "";
    }
  }
  function renderAvatar(user, name) {
    const photoUrl = user.user_metadata?.avatar_url || user.user_metadata?.picture || savedLocalAvatar(user);
    avatar.replaceChildren();
    if (photoUrl) {
      const image = document.createElement("img");
      image.src = photoUrl;
      image.alt = "";
      avatar.append(image);
      avatar.classList.add("has-photo");
    } else {
      avatar.classList.remove("has-photo");
      avatar.textContent = initials(name);
    }
    avatar.setAttribute("aria-label", "Change profile picture for " + name);
  }

  function showAccount(auth) {
    const user = auth.user;
    if (!user) return;
    const email = user.email || "";
    const name = user.user_metadata?.full_name || user.user_metadata?.username || email.split("@")[0] || "friend";
    const displayName = name.trim().split(/s+/)[0] || "friend";
    nameHeading.textContent = displayName + ".";
    renderAvatar(user, name);
    emailLine.textContent = email || "Email not available";
    nameInput.value = user.user_metadata?.full_name || name;
    dashboardLink.href = auth.dashboardFor ? auth.dashboardFor(auth.role) : "student.html";
  }

  function announceProfileChange(user) {
    if (!user) return;
    window.AIA_AUTH.user = user;
    document.dispatchEvent(new CustomEvent("aia:profile-updated", { detail: { user: user } }));
    showAccount(window.AIA_AUTH);
  }

  function compressImage(file) {
    return new Promise(function (resolve, reject) {
      const objectUrl = URL.createObjectURL(file);
      const image = new Image();
      image.onload = function () {
        const scale = Math.min(1, 512 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error("Could not prepare the image."));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(objectUrl);
        canvas.toBlob(function (blob) {
          if (!blob) {
            reject(new Error("Could not prepare the image."));
            return;
          }
          resolve(blob);
        }, "image/jpeg", 0.86);
      };
      image.onerror = function () {
        URL.revokeObjectURL(objectUrl);
        reject(new Error("This image could not be opened. Choose a JPG, PNG or WebP image."));
      };
      image.src = objectUrl;
    });
  }

  async function uploadProfilePhoto(file) {
    const auth = window.AIA_AUTH || {};
    if (!auth.client || !auth.user) {
      setFeedback("Sign in again to update your profile picture.", true);
      return;
    }
    if (!file.type.startsWith("image/")) {
      setFeedback("Choose an image file.", true);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFeedback("Choose an image smaller than 5 MB.", true);
      return;
    }

    const uploadButton = photoChoose;
    uploadButton.disabled = true;
    setFeedback("Preparing your profile picture…", false);
    try {
      const imageBlob = await compressImage(file);
      const path = auth.user.id + "/avatar.jpg";
      const storage = auth.client.storage.from("profile-photos");
      const uploaded = await storage.upload(path, imageBlob, {
        cacheControl: "3600",
        contentType: "image/jpeg",
        upsert: true
      });
      if (uploaded.error) {
        setFeedback("Photo storage needs setup. Apply profile-photos-schema.sql in Supabase, then try again. " + uploaded.error.message, true);
        return;
      }

      const publicUrl = storage.getPublicUrl(path).data.publicUrl + "?v=" + Date.now();
      const updated = await auth.client.auth.updateUser({ data: { avatar_url: publicUrl } });
      if (updated.error) {
        setFeedback("The photo uploaded, but the profile could not be updated. " + updated.error.message, true);
        return;
      }
      announceProfileChange(updated.data?.user);
      setFeedback("Your profile picture has been updated.", false);
    } catch (error) {
      setFeedback(error.message || "Could not update your profile picture.", true);
    } finally {
      uploadButton.disabled = false;
      photoInput.value = "";
    }
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const auth = window.AIA_AUTH || {};
    if (!auth.client || !auth.user) {
      setFeedback("Sign in again to update your profile.", true);
      return;
    }
    const fullName = nameInput.value.trim();
    if (!fullName) {
      setFeedback("Enter a display name.", true);
      nameInput.focus();
      return;
    }
    const button = form.querySelector("button[type='submit']");
    button.disabled = true;
    setFeedback("Saving your name…", false);
    const result = await auth.client.auth.updateUser({ data: { full_name: fullName } });
    button.disabled = false;
    if (result.error) {
      setFeedback("Could not save your name: " + result.error.message, true);
      return;
    }
    announceProfileChange(result.data?.user);
    setFeedback("Your name has been updated.", false);
  });

  avatar.addEventListener("click", function () { photoInput.click(); });
  photoChoose.addEventListener("click", function () { photoInput.click(); });
  photoInput.addEventListener("change", function () {
    const file = photoInput.files?.[0];
    if (file) uploadProfilePhoto(file);
  });

  themeSelect.value = localStorage.getItem("aia-theme") || document.body.dataset.theme || "dark";
  themeSelect.addEventListener("change", function () {
    const theme = themeSelect.value === "light" ? "light" : "dark";
    if (window.AIA_PORTAL && window.AIA_PORTAL.setTheme) {
      window.AIA_PORTAL.setTheme(theme, true);
    } else {
      document.body.dataset.theme = theme;
      localStorage.setItem("aia-theme", theme);
    }
  });

  signOutButton.addEventListener("click", async function () {
    const auth = window.AIA_AUTH || {};
    signOutButton.disabled = true;
    if (auth.client) await auth.client.auth.signOut();
    window.location.href = "home.html";
  });

  if (window.AIA_PORTAL?.whenAuthReady) {
    window.AIA_PORTAL.whenAuthReady(showAccount);
  } else {
    document.addEventListener("aia:auth-ready", function (event) { showAccount(event.detail || {}); });
  }
})();
