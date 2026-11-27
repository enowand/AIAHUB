(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const safe = window.AIA_PORTAL.safe;
  const key = "aia-admin-profile:";
  let profile = {};
  let client = null;
  let photoData = "";

  const initials = (name) =>
    String(name || "Admin").trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toUpperCase() || "AD";

  function putAvatar(element, text, photo) {
    if (!element) return;
    element.innerHTML = photo
      ? '<img src="' + safe(photo) + '" alt="">'
      : '<span>' + safe(text) + '</span>';
  }

  function render() {
    const name = profile.displayName || profile.fullName || "Administrator";
    const badge = profile.badge || "Administrator";
    const photo = photoData || profile.avatarUrl || "";
    const init = initials(name);

    $("admin-photo-initials").textContent = init;
    $("admin-preview-initials").textContent = init;
    putAvatar($("admin-photo-preview"), init, photo);
    putAvatar($("admin-preview-avatar"), init, photo);
    $("admin-preview-name").textContent = name;
    $("admin-preview-badge").textContent = badge;
    $("admin-preview-bio").textContent = profile.bio || "Add a short introduction to personalize your admin profile.";
    $("admin-preview-email").textContent = profile.email || "admin@school.org";
    $("admin-profile-save-state").textContent = profile.fullName ? "Profile ready" : "Profile setup";
  }

  function resizePhoto(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      const image = new Image();
      reader.onerror = reject;
      image.onerror = reject;
      reader.onload = () => {
        image.onload = () => {
          const scale = Math.min(1, 640 / Math.max(image.width, image.height));
          const canvas = document.createElement("canvas");
          canvas.width = Math.max(1, Math.round(image.width * scale));
          canvas.height = Math.max(1, Math.round(image.height * scale));
          const context = canvas.getContext("2d");
          if (!context) {
            reject(new Error("Could not prepare the image."));
            return;
          }
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL("image/jpeg", 0.82));
        };
        image.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.AIA_PORTAL.whenAuthReady(async function (auth) {
    client = auth?.client || window.AIA_AUTH?.client || null;
    const user = auth?.user || window.AIA_AUTH?.user || null;
    const userId = user?.id || "preview";
    const localKey = key + userId;
    const form = $("admin-profile-form");
    const feedback = $("admin-profile-feedback");
    const photoInput = form.elements.photo;
    const photoStatus = $("admin-photo-status");

    try {
      profile = JSON.parse(localStorage.getItem(localKey) || "{}");
    } catch (_) {
      profile = {};
    }

    if (user) {
      profile.email = user.email || profile.email || "";
      profile.fullName = profile.fullName || user.user_metadata?.full_name || user.email?.split("@")[0] || "";
      if (client) {
        try {
          const result = await client.from("admin_profiles").select("*").eq("user_id", user.id).maybeSingle();
          if (result.error) {
            feedback.textContent = "Could not load your saved admin profile: " + result.error.message;
          } else if (result.data) {
            profile = {
              fullName: result.data.full_name,
              displayName: result.data.display_name,
              badge: result.data.badge,
              bio: result.data.bio,
              phone: result.data.phone,
              email: user.email || "",
              avatarUrl: result.data.avatar_url
            };
          }
        } catch (error) {
          feedback.textContent = "Could not load your saved admin profile: " + (error?.message || "Please try again.");
        }
      }
    }

    form.elements.fullName.value = profile.fullName || "";
    form.elements.displayName.value = profile.displayName || "";
    form.elements.badge.value = profile.badge || "Administrator";
    form.elements.email.value = profile.email || "";
    form.elements.phone.value = profile.phone || "";
    form.elements.bio.value = profile.bio || "";
    render();

    function sync() {
      profile = {
        ...profile,
        fullName: form.elements.fullName.value.trim(),
        displayName: form.elements.displayName.value.trim(),
        badge: form.elements.badge.value.trim() || "Administrator",
        email: form.elements.email.value,
        phone: form.elements.phone.value.trim(),
        bio: form.elements.bio.value.trim()
      };
      render();
    }

    form.addEventListener("input", sync);
    photoInput.addEventListener("change", async () => {
      const file = photoInput.files?.[0];
      if (!file) return;

      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        feedback.textContent = "Choose a JPG, PNG, or WebP image.";
        photoStatus.textContent = "Unsupported image type.";
        photoInput.value = "";
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        feedback.textContent = "Choose a photo smaller than 8 MB.";
        photoStatus.textContent = "This file is too large.";
        photoInput.value = "";
        return;
      }

      photoStatus.textContent = "Preparing " + file.name + "…";
      try {
        photoData = await resizePhoto(file);
        profile.avatarUrl = photoData;
        render();
        photoStatus.textContent = file.name + " selected. Save your profile to keep it.";
        feedback.textContent = "Photo preview ready. Save your profile to upload it to your account.";
      } catch (error) {
        feedback.textContent = "That image could not be opened. Choose a JPG, PNG, or WebP image.";
        photoStatus.textContent = "Could not read this image.";
      }
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      sync();
      profile.avatarUrl = photoData || profile.avatarUrl || "";

      let localSaved = false;
      try {
        localStorage.setItem(localKey, JSON.stringify(profile));
        localSaved = true;
      } catch (_) {}

      let synced = false;
      let syncError = "";
      if (client && user) {
        try {
          const result = await client.from("admin_profiles").upsert({
            user_id: user.id,
            full_name: profile.fullName,
            display_name: profile.displayName,
            badge: profile.badge,
            bio: profile.bio,
            phone: profile.phone,
            avatar_url: profile.avatarUrl
          }, { onConflict: "user_id" });
          synced = !result.error;
          syncError = result.error?.message || "";
        } catch (error) {
          syncError = error?.message || "Unexpected save error.";
        }
      }

      if (synced) {
        feedback.textContent = "Profile and photo saved to your admin account.";
        $("admin-profile-save-state").textContent = "Synced";
        if (photoStatus && profile.avatarUrl) photoStatus.textContent = "Photo saved to your account.";
      } else if (client && user) {
        feedback.textContent = "Could not sync your profile to Supabase" +
          (syncError ? ": " + syncError : ".") +
          " Check that admin-profile-schema.sql and admin-data-access-schema.sql have been run.";
        $("admin-profile-save-state").textContent = localSaved ? "Saved on device" : "Not saved";
      } else {
        feedback.textContent = localSaved
          ? "Profile saved on this device only. Sign in to sync it to your admin account."
          : "Could not save the profile on this device.";
        $("admin-profile-save-state").textContent = localSaved ? "Saved on device" : "Not saved";
      }
    });

    const menu = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".main-nav");
    menu?.addEventListener("click", () => {
      const open = menu.getAttribute("aria-expanded") !== "true";
      menu.setAttribute("aria-expanded", String(open));
      nav?.classList.toggle("open", open);
    });

    if (!client || !user) {
      feedback.textContent = "Profile preview is ready. Sign in to save it to your admin account.";
    }
  });
})();
