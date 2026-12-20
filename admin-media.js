(function () {
  "use strict";
  const byId = id => document.getElementById(id);
  const form = byId("media-form");
  const feedback = byId("media-feedback");
  const preview = byId("media-preview");
  const list = byId("media-list");
  const collectionFilter = byId("media-collection-filter");
  const statusFilter = byId("media-status-filter");
  const more = byId("media-load-more");
  const folders = window.AIA_GALLERY_PHOTO_FOLDERS || {};
  const names = {
    football:"Football", basketball:"Basketball", "table-tennis":"Table tennis",
    volleyball:"Volleyball", netball:"Netball", swimming:"Swimming", chess:"Chess",
    "easc-convention":"EASC Convention", "school-events":"School events"
  };
  const staticItems = Object.entries(folders).flatMap(([collection, sources]) =>
    sources.flatMap(source => source.files.map(file => ({
      collection_id:collection, source:(source.folder + "/" + file).replace(/ /g, "%20"),
      title:file, media_type:"image", static:true
    })))
  );
  let items = [], visible = [], limit = 24, previewUrl = "", moderationReady = false;
  const say = (message, ok = false) => {
    feedback.textContent = message;
    feedback.style.color = ok ? "#00b96b" : "#ff8a24";
  };
  const escape = value => window.AIA_PORTAL.safe(String(value == null ? "" : value));
  Object.entries(names).forEach(([id, name]) => collectionFilter.add(new Option(name, id)));

  function render() {
    visible = items.filter(item =>
      (!collectionFilter.value || item.collection_id === collectionFilter.value) &&
      (statusFilter.value === "hidden" ? item.hidden : !item.hidden)
    );
    list.replaceChildren();
    if (!visible.length) {
      const empty = document.createElement("div");
      empty.className = "ac-empty";
      empty.textContent = "No matching gallery media.";
      list.append(empty);
    }
    visible.slice(0, limit).forEach((item, index) => {
      const card = document.createElement("article");
      card.className = "ac-media-card";
      const media = document.createElement(item.media_type === "video" ? "video" : "img");
      media.src = item.static ? item.source : item.public_url;
      if (media.tagName === "VIDEO") media.controls = true;
      else { media.alt = ""; media.loading = "lazy"; }
      const copy = document.createElement("div");
      copy.className = "ac-media-copy";
      const title = document.createElement("strong");
      title.textContent = item.title;
      const detail = document.createElement("small");
      detail.textContent = (names[item.collection_id] || item.collection_id) + (item.static ? " · Site photo" : " · Upload");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ac-remove";
      button.textContent = item.hidden ? "Restore" : item.static ? "Hide photo" : "Remove upload";
      button.disabled = item.static && !moderationReady;
      button.addEventListener("click", () => changeItem(item, button));
      copy.append(title, detail, button);
      card.append(media, copy);
      list.append(card);
    });
    more.hidden = visible.length <= limit;
  }
  collectionFilter.addEventListener("change", () => { limit = 24; render(); });
  statusFilter.addEventListener("change", () => { limit = 24; render(); });
  more.addEventListener("click", () => { limit += 24; render(); });

  window.AIA_PORTAL.whenAuthReady(async function (auth) {
    const client = auth?.client || window.AIA_AUTH?.client;
    const user = auth?.user || window.AIA_AUTH?.user;
    if (!client || !user || (auth?.role || window.AIA_AUTH?.role) !== "admin") {
      say("Sign in with an admin account to manage gallery media.");
      form.querySelectorAll("input,select,textarea,button").forEach(el => { el.disabled = true; });
      list.innerHTML = '<div class="ac-empty">Admin sign-in is required.</div>';
      return;
    }
    async function load() {
      const [uploads, hidden] = await Promise.all([
        client.from("gallery_media").select("id,title,collection_id,media_type,file_path,public_url").order("created_at", {ascending:false}),
        client.from("gallery_hidden_photos").select("collection_id,source")
      ]);
      moderationReady = !hidden.error;
      const hiddenKeys = new Set((hidden.data || []).map(item => item.collection_id + "\n" + item.source));
      items = (uploads.data || []).concat(staticItems.map(item => ({
        ...item, hidden:hiddenKeys.has(item.collection_id + "\n" + item.source)
      })));
      if (hidden.error) say("Run gallery-moderation-schema.sql in Supabase to enable hiding site photos.");
      else if (uploads.error) say("Could not load uploaded media. Check the gallery permissions.");
      render();
    }
    async function changeItem(item, button) {
      if (!item.static && !confirm("Remove this upload from the gallery?")) return;
      button.disabled = true;
      try {
        if (item.static) {
          const query = item.hidden
            ? client.from("gallery_hidden_photos").delete().eq("collection_id", item.collection_id).eq("source", item.source)
            : client.from("gallery_hidden_photos").insert({collection_id:item.collection_id, source:item.source});
          const result = await query;
          if (result.error) throw result.error;
        } else {
          const result = await client.from("gallery_media").delete().eq("id", item.id).select("id");
          if (result.error) throw result.error;
          if (!result.data?.length) throw new Error("The upload could not be removed. Check admin permissions.");
          if (item.file_path) {
            const cleanup = await client.storage.from("gallery-media").remove([item.file_path]);
            if (cleanup.error) {
              await load();
              say("Upload removed from the gallery, but storage cleanup failed. " + cleanup.error.message);
              return;
            }
          }
        }
        await load();
        say(item.hidden ? "Photo restored." : item.static ? "Photo hidden from the gallery." : "Upload removed.", true);
      } catch (error) {
        say("Could not update this item. " + (error.message || "Check admin permissions."));
      } finally { button.disabled = false; }
    }
    const input = form.elements.file;
    input.addEventListener("change", function () {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      preview.replaceChildren();
      const file = input.files?.[0];
      if (!file) { preview.textContent = "Selected media preview appears here."; return; }
      previewUrl = URL.createObjectURL(file);
      const media = document.createElement(file.type.startsWith("video/") ? "video" : "img");
      media.src = previewUrl;
      if (media.tagName === "VIDEO") { media.controls = true; media.muted = true; }
      else media.alt = file.name;
      preview.append(media);
    });
    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      const file = input.files?.[0];
      if (!file) return;
      if (file.size > 52428800) { say("Choose a file smaller than 50 MB."); return; }
      const submit = form.querySelector('[type="submit"]');
      if (submit.disabled) return;
      submit.disabled = true;
      const data = new FormData(form);
      const path = user.id + "/" + crypto.randomUUID() + "." + (file.name.split(".").pop() || "dat").replace(/[^a-z0-9]/gi, "");
      try {
        say("Uploading media…");
        const upload = await client.storage.from("gallery-media").upload(path, file, {contentType:file.type});
        if (upload.error) throw upload.error;
        const url = client.storage.from("gallery-media").getPublicUrl(path).data.publicUrl;
        const saved = await client.from("gallery_media").insert({
          title:String(data.get("title")).trim(), caption:String(data.get("caption") || "").trim(),
          collection_id:String(data.get("collection")), media_type:file.type.startsWith("video/") ? "video" : "image",
          file_path:path, public_url:url, created_by:user.id
        });
        if (saved.error) {
          await client.storage.from("gallery-media").remove([path]);
          throw saved.error;
        }
        form.reset();
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        preview.textContent = "Selected media preview appears here.";
        await load();
        say("Media published to the gallery.", true);
      } catch (error) { say("Could not publish media. " + (error.message || "")); }
      finally { submit.disabled = false; }
    });
    byId("admin-logout").onclick = async function () {
      await client.auth.signOut();
      location.href = "login.html";
    };
    const theme = document.querySelector(".theme-toggle");
    if (localStorage.getItem("aia-theme")) document.body.dataset.theme = localStorage.getItem("aia-theme");
    theme.onclick = function () {
      document.body.dataset.theme = document.body.dataset.theme === "dark" ? "light" : "dark";
      localStorage.setItem("aia-theme", document.body.dataset.theme);
    };
    await load();
  });
})();
