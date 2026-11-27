(function () {
  "use strict";

  const params = new URLSearchParams(window.location.search);
  const image = document.getElementById("photo-page-image");
  const caption = document.getElementById("photo-page-caption");
  const collectionName = document.getElementById("photo-collection-name");
  const counter = document.getElementById("photo-counter");
  const thumbnails = document.getElementById("photo-page-thumbnails");
  const status = document.getElementById("photo-page-status");
  const previousButton = document.getElementById("photo-previous");
  const nextButton = document.getElementById("photo-next");
  const collectionId = params.get("collection") || "";
  const backLink = document.getElementById("gallery-back-link");
  let state = null;
  let selectedIndex = 0;

  try {
    state = JSON.parse(sessionStorage.getItem("aia-gallery-photo-viewer") || "null");
  } catch (_) {}

  if (!state || state.collectionId !== collectionId || !Array.isArray(state.photos)) {
    const source = params.get("src");
    state = source ? {
      collectionId: collectionId,
      collectionName: params.get("name") || "Gallery",
      photos: [{
        src: source,
        caption: params.get("caption") || params.get("name") || "Gallery photo",
        alt: params.get("alt") || "Gallery photo"
      }]
    } : null;
  }

  if (state) {
    selectedIndex = Math.max(0, Math.min(Number(params.get("photo")) || 0, state.photos.length - 1));
    backLink.href = "gallery.html#collection=" + encodeURIComponent(state.collectionId);
  }

  function updateAddress() {
    const nextParams = new URLSearchParams(window.location.search);
    nextParams.set("photo", String(selectedIndex));
    window.history.replaceState({}, "", "photo.html?" + nextParams.toString());
  }

  function selectPhoto(index) {
    if (!state || !state.photos.length) return;
    selectedIndex = (index + state.photos.length) % state.photos.length;
    const photo = state.photos[selectedIndex];
    image.src = photo.src;
    image.alt = photo.alt || photo.caption || state.collectionName + " photo";
    caption.textContent = photo.caption || state.collectionName;
    collectionName.textContent = state.collectionName || "Gallery";
    document.title = caption.textContent + " | " + collectionName.textContent + " | AIA Hub";
    counter.textContent = (selectedIndex + 1) + " / " + state.photos.length;
    previousButton.disabled = state.photos.length < 2;
    nextButton.disabled = state.photos.length < 2;
    thumbnails.querySelectorAll("button").forEach(function (button, buttonIndex) {
      const selected = buttonIndex === selectedIndex;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    updateAddress();
  }

  function renderThumbnails() {
    thumbnails.replaceChildren();
    state.photos.forEach(function (photo, index) {
      const button = document.createElement("button");
      const thumb = document.createElement("img");
      button.type = "button";
      button.className = "photo-page-thumb";
      button.setAttribute("aria-label", "Show photo " + (index + 1));
      button.setAttribute("aria-pressed", "false");
      thumb.src = photo.src;
      thumb.alt = "";
      thumb.loading = "lazy";
      button.appendChild(thumb);
      button.addEventListener("click", function () { selectPhoto(index); });
      thumbnails.appendChild(button);
    });
  }

  if (!state || !state.photos.length) {
    status.hidden = false;
    status.textContent = "Choose a photo from the gallery to view it here.";
    previousButton.hidden = true;
    nextButton.hidden = true;
    thumbnails.hidden = true;
    return;
  }

  renderThumbnails();
  selectPhoto(selectedIndex);
  previousButton.addEventListener("click", function () { selectPhoto(selectedIndex - 1); });
  nextButton.addEventListener("click", function () { selectPhoto(selectedIndex + 1); });
  image.addEventListener("error", function () {
    status.hidden = false;
    status.textContent = "This photo could not be loaded. Go back to the gallery and choose another.";
  });
  image.addEventListener("load", function () { status.hidden = true; });
  document.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") selectPhoto(selectedIndex - 1);
    if (event.key === "ArrowRight") selectPhoto(selectedIndex + 1);
    if (event.key === "Escape") backLink.click();
  });
})();
