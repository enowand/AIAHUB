(function () {
  "use strict";

  const grid = document.getElementById("team-grid");
  const addButton = document.getElementById("team-add-button");
  const editor = document.getElementById("team-editor");
  const editorTitle = document.getElementById("team-editor-title");
  const status = document.getElementById("team-status");
  const photoInput = document.getElementById("team-photo");
  const photoPreview = document.getElementById("team-photo-preview");
  const nameInput = document.getElementById("team-name");
  const roleInput = document.getElementById("team-role");
  const idInput = document.getElementById("team-member-id");
  const saveButton = document.getElementById("team-save");
  const members = [];
  const LYDIA_MEMBER_ID = "6d98bd7a-0c3e-4e48-9642-1bc3de801005";
  const LYDIA_PHOTO_FALLBACK = "assets/about-team/lydia-ajore.jpg";
  let client = null;
  let currentUser = null;
  let isAdmin = false;
  let editing = null;
  let previewUrl = "";

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function initials(name) {
    return String(name || "AIA").trim().split(/\s+/).slice(0, 2).map(function (part) {
      return part.charAt(0);
    }).join("").toUpperCase() || "AIA";
  }

  function memberPhotoFallback(member) {
    const isLydia = member && (member.id === LYDIA_MEMBER_ID || String(member.name || "").trim().toLowerCase() === "lydia ajore");
    return isLydia ? LYDIA_PHOTO_FALLBACK : "";
  }

  function showStatus(message, isError) {
    status.hidden = !message;
    status.textContent = message || "";
    status.classList.toggle("is-error", Boolean(isError));
  }

  function setPreview(url, label, fallbackUrl) {
    if (previewUrl && previewUrl !== url) URL.revokeObjectURL(previewUrl);
    previewUrl = url && url.indexOf("blob:") === 0 ? url : "";
    photoPreview.replaceChildren();
    if (url) {
      const image = document.createElement("img");
      image.src = url;
      image.alt = "";
      if (fallbackUrl) {
        image.addEventListener("error", function () {
          if (image.getAttribute("src") !== fallbackUrl) image.src = fallbackUrl;
        }, { once: true });
      }
      photoPreview.append(image);
    } else {
      const plus = document.createElement("span");
      plus.textContent = "＋";
      photoPreview.append(plus);
    }
    photoPreview.setAttribute("aria-label", label || "Photo preview");
  }

  function closeEditor() {
    editor.hidden = true;
    editor.reset();
    editing = null;
    idInput.value = "";
    editorTitle.textContent = "Add a team member";
    saveButton.textContent = "Save profile";
    setPreview("", "Add a profile photo");
    showStatus("", false);
  }

  function openEditor(member) {
    editing = member || null;
    editor.reset();
    idInput.value = member ? member.id : "";
    nameInput.value = member ? member.name : "";
    roleInput.value = member ? member.role : "";
    editorTitle.textContent = member ? "Edit team member" : "Add a team member";
    saveButton.textContent = member ? "Save changes" : "Save profile";
    setPreview(member ? member.image_url : "", member ? "Current member photo" : "Add a profile photo", member ? memberPhotoFallback(member) : "");
    editor.hidden = false;
    editor.scrollIntoView({ behavior: "smooth", block: "nearest" });
    showStatus("", false);
    nameInput.focus({ preventScroll: true });
  }

  function renderMember(member) {
    const fallbackUrl = memberPhotoFallback(member);
    const image = member.image_url
      ? '<img src="' + escapeHtml(member.image_url) + '" alt="' + escapeHtml(member.name) + '" loading="lazy"' + (fallbackUrl ? ' data-image-fallback="' + escapeHtml(fallbackUrl) + '"' : '') + '>'
      : '<span class="team-card-placeholder" aria-hidden="true">' + escapeHtml(initials(member.name)) + "</span>";
    const actions = isAdmin
      ? '<div class="team-card-actions"><button type="button" data-edit="' + escapeHtml(member.id) + '">Edit profile</button><button type="button" data-delete="' + escapeHtml(member.id) + '">Remove</button></div>'
      : "";
    return '<article class="team-card"><div class="team-card-photo">' + image + '</div><div class="team-card-copy"><h3>' +
      escapeHtml(member.name) + '</h3><p>' + escapeHtml(member.role) + "</p></div>" + actions + "</article>";
  }

  function render() {
    if (!members.length) {
      grid.innerHTML = '<div class="team-empty"><span class="empty-spark" aria-hidden="true">✳</span><p>Good things are built together.</p><span>' +
        (isAdmin ? "Add the first team profile with a photo and role." : "Team profiles will appear here soon.") +
        "</span></div>";
      return;
    }

    const foundersAndDevelopers = members.filter(function (member) { return /founder|developer/i.test(member.role || ""); });
    const creativeTeam = members.filter(function (member) { return !/founder|developer/i.test(member.role || ""); });
    const familyConnector = foundersAndDevelopers.length && creativeTeam.length
      ? '<div class="team-family-connector" aria-hidden="true"><span></span><span></span><span></span></div>'
      : "";
    grid.innerHTML = (foundersAndDevelopers.length
      ? '<div class="team-row team-row-developers" aria-label="AIA Hub founders and developers">' + foundersAndDevelopers.map(renderMember).join("") + "</div>"
      : "") + (creativeTeam.length
      ? familyConnector + '<div class="team-row team-row-creative" aria-label="AIA Hub creative team">' + creativeTeam.map(renderMember).join("") + "</div>"
      : "");

    grid.querySelectorAll("img[data-image-fallback]").forEach(function (image) {
      image.addEventListener("error", function () {
        const fallbackUrl = image.getAttribute("data-image-fallback");
        if (fallbackUrl && image.getAttribute("src") !== fallbackUrl) image.src = fallbackUrl;
      }, { once: true });
    });

    grid.querySelectorAll("[data-edit]").forEach(function (button) {
      button.addEventListener("click", function () {
        const member = members.find(function (item) { return item.id === button.dataset.edit; });
        if (member) openEditor(member);
      });
    });
    grid.querySelectorAll("[data-delete]").forEach(function (button) {
      button.addEventListener("click", function () {
        const member = members.find(function (item) { return item.id === button.dataset.delete; });
        if (member) removeMember(member);
      });
    });
  }

  function explainSetup(error) {
    const detail = error && error.message ? " (" + error.message + ")" : "";
    showStatus("Team editing needs the one-time database setup. Run admin-content-schema.sql in the Supabase SQL Editor, then refresh this page." + detail, true);
  }

  async function loadMembers() {
    if (!client) {
      if (isAdmin) showStatus("Supabase is not connected on this page, so team profiles cannot be saved yet.", true);
      return;
    }
    const result = await client.from("about_team_members").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true });
    if (result.error) {
      if (isAdmin) explainSetup(result.error);
      render();
      return;
    }
    members.splice(0, members.length, ...(result.data || []));
    render();
  }

  function makePhoto(file) {
    return new Promise(function (resolve, reject) {
      if (!file) return resolve(null);
      if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
        return reject(new Error("Choose a JPG, PNG, or WebP image."));
      }
      if (!window.createImageBitmap) {
        return reject(new Error("This browser cannot prepare the photo. Try a JPG or PNG in a recent browser."));
      }
      window.createImageBitmap(file).then(function (bitmap) {
        const ratio = Math.min(1, 850 / bitmap.width, 1000 / bitmap.height);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
        canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
        const context = canvas.getContext("2d");
        context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
        bitmap.close();
        canvas.toBlob(function (blob) {
          if (!blob) return reject(new Error("The photo could not be prepared."));
          resolve(blob);
        }, "image/jpeg", 0.88);
      }).catch(function () {
        reject(new Error("That photo could not be opened. Try a JPG, PNG, or WebP image."));
      });
    });
  }

  function newFileName() {
    const token = window.crypto && window.crypto.randomUUID
      ? window.crypto.randomUUID()
      : Date.now().toString(36) + Math.random().toString(36).slice(2);
    return "team/" + currentUser.id + "/" + token + ".jpg";
  }

  async function saveMember(event) {
    event.preventDefault();
    if (!client || !currentUser || !isAdmin) return;
    const name = nameInput.value.trim();
    const role = roleInput.value.trim();
    const file = photoInput.files && photoInput.files[0];
    if (!name || !role) return showStatus("Enter the member’s name and role.", true);
    if (!editing && !file) return showStatus("Choose a photo for this member.", true);

    saveButton.disabled = true;
    showStatus("Saving team profile…", false);
    let uploadedPath = "";
    let imageUrl = editing ? editing.image_url : "";
    let filePath = editing ? editing.file_path : "";

    try {
      if (file) {
        const photo = await makePhoto(file);
        uploadedPath = newFileName();
        const upload = await client.storage.from("gallery-media").upload(uploadedPath, photo, {
          contentType: "image/jpeg",
          cacheControl: "3600",
          upsert: false
        });
        if (upload.error) throw upload.error;
        filePath = uploadedPath;
        imageUrl = client.storage.from("gallery-media").getPublicUrl(uploadedPath).data.publicUrl;
      }

      const record = {
        name: name,
        role: role,
        image_url: imageUrl,
        file_path: filePath,
        sort_order: editing ? editing.sort_order : members.length,
        created_by: currentUser.id
      };
      if (editing) record.id = editing.id;
      const saved = await client.from("about_team_members").upsert(record).select("*").single();
      if (saved.error) throw saved.error;

      if (editing && file && editing.file_path && editing.file_path !== uploadedPath) {
        await client.storage.from("gallery-media").remove([editing.file_path]);
      }
      const index = members.findIndex(function (member) { return member.id === saved.data.id; });
      if (index >= 0) members[index] = saved.data;
      else members.push(saved.data);
      members.sort(function (a, b) { return a.sort_order - b.sort_order; });
      render();
      closeEditor();
      showStatus("Profile saved. It’s now visible on the About page.", false);
    } catch (error) {
      if (uploadedPath) await client.storage.from("gallery-media").remove([uploadedPath]);
      showStatus(error && error.message ? "Could not save this profile: " + error.message : "Could not save this profile. Please try again.", true);
    } finally {
      saveButton.disabled = false;
    }
  }

  async function removeMember(member) {
    if (!window.confirm("Remove " + member.name + " from the About page?")) return;
    const result = await client.from("about_team_members").delete().eq("id", member.id);
    if (result.error) {
      showStatus("Could not remove this profile: " + result.error.message, true);
      return;
    }
    if (member.file_path) await client.storage.from("gallery-media").remove([member.file_path]);
    const index = members.findIndex(function (item) { return item.id === member.id; });
    if (index >= 0) members.splice(index, 1);
    render();
    showStatus("Profile removed.", false);
  }

  photoInput.addEventListener("change", function () {
    const file = photoInput.files && photoInput.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file), "Selected member photo");
  });
  addButton.addEventListener("click", function () { openEditor(null); });
  document.getElementById("team-cancel").addEventListener("click", closeEditor);
  document.getElementById("team-cancel-secondary").addEventListener("click", closeEditor);
  editor.addEventListener("submit", saveMember);

  function onAuth(auth) {
    client = auth.client || (window.AIA_AUTH && window.AIA_AUTH.client) || null;
    currentUser = auth.user || (window.AIA_AUTH && window.AIA_AUTH.user) || null;
    isAdmin = Boolean(currentUser && auth.role === "admin");
    if (isAdmin) addButton.hidden = false;
    loadMembers();
  }

  if (window.AIA_PORTAL && window.AIA_PORTAL.whenAuthReady) {
    window.AIA_PORTAL.whenAuthReady(onAuth);
  } else {
    document.addEventListener("aia:auth-ready", function (event) { onAuth(event.detail || {}); });
  }
})();
