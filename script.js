const body = document.body;
const rainbow = ["#ff4c75", "#ff8a22", "#e8d400", "#00c878", "#00bde9", "#3d83ff", "#854bff", "#ff36b4"];
function setOutlinedText(id, text) {
  const element = document.getElementById(id);
  [...text].forEach((character, index) => {
    const span = document.createElement("span");
    span.className = "title-letter";
    span.style.setProperty("--letter-color", rainbow[index % rainbow.length]);
    span.textContent = character === " " ? "\u00a0" : character;
    element.appendChild(span);
  });
}
setOutlinedText("title-one", "PLAY");
setOutlinedText("title-two", "THE GAME");

const coverVideo = document.querySelector(".cover-background-video");
const tourCaption = document.querySelector(".tour-scene-caption");
const tourName = document.getElementById("tour-scene-name");
const tourAnnouncement = document.getElementById("tour-scene-announcement");
const tourScenes = [
  { start: 0, name: "BASKETBALL" },
  { start: 10.5, name: "FOOTBALL" },
  { start: 20.5, name: "TABLE TENNIS" },
  { start: 30, name: "NETBALL" },
  { start: 40.5, name: "SWIMMING" }
];

if (coverVideo && tourCaption && tourName) {
  let activeScene = -1;
  let typingTimer = 0;
  let visibilityTimer = 0;

  function typeText(element, value, delay, onComplete) {
    element.textContent = "";
    let position = 0;

    function addNextCharacter() {
      element.textContent = value.slice(0, position + 1);
      position += 1;
      if (position < value.length) {
        typingTimer = window.setTimeout(addNextCharacter, delay);
      } else if (onComplete) {
        onComplete();
      }
    }

    if (!value) {
      if (onComplete) onComplete();
      return;
    }
    addNextCharacter();
  }

  function showScene(scene, index) {
    activeScene = index;
    window.clearTimeout(typingTimer);
    window.clearTimeout(visibilityTimer);
    tourCaption.classList.add("is-visible", "is-typing");
    tourName.textContent = "";
    if (tourAnnouncement) {
      tourAnnouncement.textContent = scene.name;
    }

    visibilityTimer = window.setTimeout(function () {
      tourCaption.classList.remove("is-visible");
    }, 6000);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      tourName.textContent = scene.name;
      tourCaption.classList.remove("is-typing");
      return;
    }

    typeText(tourName, scene.name, 95, function () {
      tourCaption.classList.remove("is-typing");
    });
  }

  function updateTourScene() {
    const time = Number.isFinite(coverVideo.currentTime) ? coverVideo.currentTime : 0;
    let sceneIndex = 0;
    for (let index = 1; index < tourScenes.length; index += 1) {
      if (time >= tourScenes[index].start) sceneIndex = index;
    }
    if (sceneIndex !== activeScene) showScene(tourScenes[sceneIndex], sceneIndex);
  }

  coverVideo.addEventListener("timeupdate", updateTourScene);
  coverVideo.addEventListener("seeked", updateTourScene);
  coverVideo.addEventListener("loadedmetadata", updateTourScene);
  updateTourScene();
}
