(function () {
  "use strict";

  window.AIA_PORTAL.whenAuthReady(async function (auth) {
    const user = auth?.user || window.AIA_AUTH?.user;
    const client = auth?.client || window.AIA_AUTH?.client;
    if (!user) return;

    const localKey = "aia-admin-profile:" + user.id;
    let profile = {};
    try { profile = JSON.parse(localStorage.getItem(localKey) || "{}"); } catch (_) {}

    function applyProfile() {
      const name = profile.displayName || profile.fullName;
      const heading = document.getElementById("admin-display-name");
      const badge = document.getElementById("admin-profile-badge");
      const avatar = document.getElementById("admin-avatar");
      if (heading && name) heading.textContent = name;
      if (badge && profile.badge) badge.textContent = profile.badge;
      if (avatar && profile.avatarUrl) {
        const image = document.createElement("img");
        image.src = profile.avatarUrl;
        image.alt = "";
        avatar.replaceChildren(image);
      } else if (avatar && name) {
        avatar.textContent = window.AIA_PORTAL.initialsFrom(name);
      }
    }

    applyProfile();
    if (!client) return;
    try {
      const result = await client.from("admin_profiles")
        .select("full_name,display_name,badge,avatar_url")
        .eq("user_id", user.id)
        .abortSignal(AbortSignal.timeout(15000))
        .maybeSingle();
      if (result.error || !result.data) return;
      profile = {
        ...profile,
        fullName: result.data.full_name,
        displayName: result.data.display_name,
        badge: result.data.badge,
        avatarUrl: result.data.avatar_url
      };
      try { localStorage.setItem(localKey, JSON.stringify(profile)); } catch (_) {}
      applyProfile();
    } catch (_) {
      // Keep the cached profile visible if the account service is unavailable.
    }
  });
})();
