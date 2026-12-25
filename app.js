"use strict";

const examples = [
  {
    name: "Notification settings · Hindi",
    original: "Notification settings",
    translation: "सूचनाएँ पाने की अपनी प्राथमिकताएँ बदलें",
    language: "hi",
    direction: "ltr",
  },
  {
    name: "Save changes · Hindi",
    original: "Save changes",
    translation: "बदलाव सहेजें",
    language: "hi",
    direction: "ltr",
  },
  {
    name: "Continue to payment · Hindi",
    original: "Continue to payment",
    translation: "भुगतान करने के लिए आगे बढ़ें",
    language: "hi",
    direction: "ltr",
  },
  {
    name: "Account settings · Arabic",
    original: "Manage account settings",
    translation: "إدارة إعدادات الحساب",
    language: "ar",
    direction: "rtl",
  },
];

const workspace = document.querySelector(".workspace");
const exampleSelect = document.querySelector("#example");
const range = document.querySelector("#width-range");
const number = document.querySelector("#width-number");
const scrollHint = document.querySelector("#scroll-hint");
const announcements = document.querySelector("#announcements");

const panels = Array.from(document.querySelectorAll("[data-panel]"), (card) => ({
  name: card.querySelector("h2").textContent,
  input: card.querySelector(".label-input"),
  direction: card.querySelector(".direction"),
  wrap: card.querySelector(".sample-wrap"),
  ellipsis: card.querySelector(".sample-ellipsis"),
  wrapStatus: card.querySelector("[data-wrap-status]"),
  ellipsisStatus: card.querySelector("[data-ellipsis-status]"),
}));
const [original, translation] = panels;
const tracks = document.querySelectorAll(".preview-track");
const textRange = document.createRange();
const inkContext = document.createElement("canvas").getContext("2d");
const minWidth = Number(range.min);
const maxWidth = Number(range.max);
let width = Number(range.defaultValue);
let previewFrame = 0;

function hasVisibleInk(sample) {
  const text = sample.textContent.trim();
  if (!text) return false;

  // A combining mark can paint ink without taking up any layout width.
  const styles = getComputedStyle(sample);
  inkContext.font = `${styles.fontStyle} ${styles.fontWeight} ${styles.fontSize} ${styles.fontFamily}`;
  inkContext.direction = styles.direction;
  const metrics = inkContext.measureText(text);
  return metrics.actualBoundingBoxLeft + metrics.actualBoundingBoxRight > 0;
}

function measurePreviews() {
  previewFrame = 0;
  const messages = [];

  for (const panel of panels) {
    const lineHeight = parseFloat(getComputedStyle(panel.wrap).lineHeight);
    const lines = Math.round(panel.wrap.getBoundingClientRect().height / lineHeight);
    const lineCount = lines === 1 ? "1 line" : `${lines} lines`;

    // Measure the full single-line text after the browser collapses ordinary spaces.
    textRange.selectNodeContents(panel.ellipsis);
    const textWidth = textRange.getBoundingClientRect().width;
    const availableWidth = panel.ellipsis.getBoundingClientRect().width;
    const isEmpty = textWidth === 0 && !hasVisibleInk(panel.ellipsis);
    const truncated = textWidth > availableWidth;
    const wrapOverflows = panel.wrap.scrollWidth > panel.wrap.clientWidth;

    panel.wrapStatus.textContent = isEmpty ? "Empty" : wrapOverflows ? `${lineCount} · Overflows` : lineCount;
    panel.wrapStatus.toggleAttribute("data-overflows", wrapOverflows);
    panel.ellipsisStatus.textContent = isEmpty ? "Empty" : truncated ? "Truncated" : "Fits";
    if (isEmpty) {
      delete panel.ellipsisStatus.dataset.fit;
      messages.push(`${panel.name} label is empty.`);
    } else {
      panel.ellipsisStatus.dataset.fit = String(!truncated);
      messages.push(`${panel.name}: ${lineCount} when wrapped${wrapOverflows ? ", with overflow" : ""}. Single line ${truncated ? "is truncated" : "fits"}.`);
    }
  }

  let needsScroll = false;
  for (const track of tracks) {
    const overflows = track.scrollWidth > track.clientWidth;
    if (overflows) {
      track.tabIndex = 0;
      track.setAttribute("aria-describedby", scrollHint.id);
      needsScroll = true;
    } else {
      track.removeAttribute("tabindex");
      track.removeAttribute("aria-describedby");
    }
  }
  scrollHint.hidden = !needsScroll;

  const message = messages.join(" ");
  if (announcements.textContent !== message) {
    announcements.textContent = message;
  }
}

function queueMeasurement() {
  if (!previewFrame) {
    previewFrame = requestAnimationFrame(measurePreviews);
  }
}

function updatePanel(panel) {
  panel.input.dir = panel.direction.value;
  for (const sample of [panel.wrap, panel.ellipsis]) {
    sample.textContent = panel.input.value;
    sample.dir = panel.input.dir;
    if (panel.input.lang) {
      sample.lang = panel.input.lang;
    } else {
      sample.removeAttribute("lang");
    }
  }
  queueMeasurement();
}

function loadExample(example) {
  original.input.value = example.original;
  original.input.lang = "en";
  original.direction.value = "ltr";
  translation.input.value = example.translation;
  translation.input.lang = example.language;
  translation.direction.value = example.direction;
  panels.forEach(updatePanel);
}

function setWidth(value) {
  width = value;
  range.value = value;
  range.setAttribute("aria-valuetext", `${value} pixels`);
  workspace.style.setProperty("--label-width", `${value}px`);
  queueMeasurement();
}

function commitWidth() {
  const entered = number.valueAsNumber;
  setWidth(Number.isFinite(entered) ? Math.min(maxWidth, Math.max(minWidth, Math.round(entered))) : width);
  number.value = width;
}

examples.forEach((example, index) => {
  exampleSelect.add(new Option(example.name, String(index)));
});

exampleSelect.addEventListener("change", () => {
  const example = examples[exampleSelect.value];
  if (example) {
    loadExample(example);
  }
});

for (const panel of panels) {
  panel.input.addEventListener("input", () => {
    panel.input.removeAttribute("lang");
    exampleSelect.value = "custom";
    updatePanel(panel);
  });
  panel.direction.addEventListener("change", () => {
    exampleSelect.value = "custom";
    updatePanel(panel);
  });
}

range.addEventListener("input", () => {
  setWidth(range.valueAsNumber);
  number.value = width;
});

number.addEventListener("input", () => {
  const entered = number.valueAsNumber;
  if (Number.isInteger(entered) && entered >= minWidth && entered <= maxWidth) {
    setWidth(entered);
  }
});
number.addEventListener("change", commitWidth);
number.addEventListener("blur", commitWidth);
number.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    commitWidth();
  }
});

window.addEventListener("resize", queueMeasurement);
exampleSelect.value = "0";
loadExample(examples[0]);
setWidth(width);
number.value = width;
workspace.hidden = false;
