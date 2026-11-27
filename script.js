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
setOutlinedText("title-one", "EXPLORE");
setOutlinedText("title-two", "THE GAME");
