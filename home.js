/* AIA Hub home page interactions */

const chartSports = [
  { name: "Football", color: "#ff5964", week: [78, 82, 84, 80, 86, 84], month: [75, 80, 83, 79, 85, 83] },
  { name: "Volleyball", color: "#ff8a24", week: [71, 75, 79, 75, 83, 75], month: [71, 76, 77, 73, 81, 77] },
  { name: "Basketball", color: "#ffd52e", week: [68, 70, 70, 75, 73, 70], month: [70, 78, 80, 74, 84, 80] },
  { name: "Netball", color: "#00d477", week: [73, 77, 82, 77, 73, 77], month: [71, 76, 75, 79, 80, 75] },
  { name: "Table tennis", color: "#00d6c4", week: [69, 72, 75, 78, 75, 75], month: [67, 75, 80, 73, 83, 80] },
  { name: "Swimming", color: "#299bff", week: [72, 76, 72, 80, 76, 76], month: [68, 73, 77, 72, 80, 77] }
];

const weekLabels = ["Oct 12", "Oct 19", "Oct 26", "Nov 02", "Nov 09", "Nov 16"];
const monthLabels = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
const svg = document.querySelector("#attendance-svg");
const tooltip = document.querySelector("#chart-tooltip");
const note = document.querySelector("#attendance-note");
const legend = document.querySelector("#chart-legend");
const periodButtons = [...document.querySelectorAll(".period-button")];
const svgNamespace = "http://www.w3.org/2000/svg";

function addSvgElement(tag, attributes, parent = svg) {
  const element = document.createElementNS(svgNamespace, tag);

  Object.entries(attributes).forEach(([name, value]) => {
    element.setAttribute(name, value);
  });

  parent.append(element);
  return element;
}

function renderLegend() {
  legend.replaceChildren();

  chartSports.forEach((sport) => {
    const item = document.createElement("li");
    const swatch = document.createElement("span");
    swatch.className = "legend-swatch";
    swatch.style.backgroundColor = sport.color;
    swatch.setAttribute("aria-hidden", "true");

    const label = document.createElement("span");
    label.textContent = sport.name;
    item.append(swatch, label);
    legend.append(item);
  });
}

function showTooltip(marker, text) {
  const chartBox = svg.getBoundingClientRect();
  const markerBox = marker.getBoundingClientRect();
  tooltip.textContent = text;
  tooltip.style.left = markerBox.left - chartBox.left + markerBox.width / 2 + "px";
  tooltip.style.top = markerBox.top - chartBox.top + "px";
  tooltip.classList.add("visible");
}

function hideTooltip() {
  tooltip.classList.remove("visible");
}

function renderChart(period = "week") {
  const labels = period === "month" ? monthLabels : weekLabels;
  const startX = 63;
  const endX = 746;
  const topY = 21;
  const bottomY = 183;
  const minimumRate = 50;
  const maximumRate = 100;

  svg.replaceChildren();

  const title = addSvgElement("title", { id: "chart-title" });
  title.textContent = period === "month" ? "Sample monthly attendance by sport" : "Sample weekly attendance by sport";

  const description = addSvgElement("desc", { id: "chart-description" });
  description.textContent = "Six thin coloured lines with circular markers compare illustrative attendance percentages for six sports.";

  [50, 60, 70, 80, 90, 100].forEach((value) => {
    const y = bottomY - ((value - minimumRate) / (maximumRate - minimumRate)) * (bottomY - topY);
    addSvgElement("line", { x1: startX, y1: y, x2: endX, y2: y, class: "chart-grid-line" });
    const label = addSvgElement("text", { x: 4, y: y + 3, class: "chart-axis-label" });
    label.textContent = value + "%";
  });

  labels.forEach((value, index) => {
    const x = startX + (index * (endX - startX)) / (labels.length - 1);
    const label = addSvgElement("text", {
      x,
      y: 211,
      class: "chart-axis-label",
      "text-anchor": "middle"
    });
    label.textContent = value;
  });

  chartSports.forEach((sport) => {
    const values = sport[period];
    const points = values.map((value, index) => {
      const x = startX + (index * (endX - startX)) / (values.length - 1);
      const y = bottomY - ((value - minimumRate) / (maximumRate - minimumRate)) * (bottomY - topY);
      return { x, y, value, index };
    });

    const pathData = points
      .map((point, index) => (index === 0 ? "M" : "L") + point.x + " " + point.y)
      .join(" ");

    addSvgElement("path", {
      d: pathData,
      class: "chart-line",
      stroke: sport.color,
      "aria-label": sport.name + " attendance trend"
    });

    points.forEach((point) => {
      const expected = sport.name === "Football" ? 50 : sport.name === "Volleyball" ? 24 : sport.name === "Basketball" ? 40 : sport.name === "Netball" ? 22 : sport.name === "Table tennis" ? 32 : 25;
      const present = Math.round((expected * point.value) / 100);
      const detail = sport.name + " · " + labels[point.index] + " · " + point.value + "% attendance (" + present + " of " + expected + " sample check-ins)";

      const marker = addSvgElement("circle", {
        cx: point.x,
        cy: point.y,
        r: 4,
        fill: sport.color,
        class: "chart-marker",
        tabindex: "0",
        role: "img",
        "aria-label": detail
      });

      marker.addEventListener("mouseenter", () => showTooltip(marker, detail));
      marker.addEventListener("mouseleave", hideTooltip);
      marker.addEventListener("focus", () => showTooltip(marker, detail));
      marker.addEventListener("blur", hideTooltip);
    });
  });

  note.textContent = "Last six " + (period === "month" ? "months" : "weeks") + " · illustrative figures, not school records.";
  periodButtons.forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.period === period));
  });
}

periodButtons.forEach((button) => {
  button.addEventListener("click", () => renderChart(button.dataset.period));
});

renderLegend();
renderChart("week");
document.addEventListener("aia:auth-ready", function (event) {
  const user = event.detail?.user;
  if (!user) return;
  const title = document.getElementById("welcome-title");
  if (!title) return;
  const metadata = user.user_metadata || {};
  const fullName = String(metadata.full_name || metadata.username || "").trim();
  const firstName = fullName.split(/s+/)[0] || String(user.email || "").split("@")[0] || "friend";
  title.textContent = "Welcome back, " + firstName + ".";
});