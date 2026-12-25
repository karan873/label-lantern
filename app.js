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
const textWidthHint = document.querySelector("#text-width");
const styleControls = document.querySelectorAll(".style-controls input, .style-controls select");
const scrollHint = document.querySelector("#scroll-hint");
const announcements = document.querySelector("#announcements");
const copyStatus = document.querySelector("#copy-status");
const summaryText = document.querySelector("#summary-text");
let summaryRevision = 0;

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
  textWidthHint.textContent = `${original.ellipsis.clientWidth} px for text`;

  for (const panel of panels) {
    const lineHeight = parseFloat(getComputedStyle(panel.wrap).lineHeight);
    const lines = Math.round(panel.wrap.getBoundingClientRect().height / lineHeight);
    const lineCount = lines === 1 ? "1 line" : `${lines} lines`;

    // Measure the full single-line text after the browser collapses ordinary spaces.
    textRange.selectNodeContents(panel.ellipsis);
    const textWidth = textRange.getBoundingClientRect().width;
    const availableWidth = panel.ellipsis.getBoundingClientRect().width;
    const isEmpty = textWidth === 0 && !hasVisibleInk(panel.ellipsis);
    // Scroll metrics round to whole pixels. Keep the range check for fractional clipping.
    const truncated = panel.ellipsis.scrollWidth > panel.ellipsis.clientWidth || textWidth > availableWidth;
    const wrapOverflows = panel.wrap.scrollWidth > panel.wrap.clientWidth;
    const wraps = !isEmpty && lines > 1;

    const warning = wrapOverflows ? " · Overflows" : wraps ? " · Wraps" : "";
    panel.wrapStatus.textContent = isEmpty ? "Empty" : lineCount + warning;
    panel.wrapStatus.toggleAttribute("data-wraps", wraps);
    panel.wrapStatus.toggleAttribute("data-overflows", !isEmpty && wrapOverflows);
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

function previewSummary() {
  // Flush edits before the next frame while retaining the click's clipboard permission.
  cancelAnimationFrame(previewFrame);
  measurePreviews();
  const style = workspace.style;
  const family = document.querySelector("#font-family").selectedOptions[0].textContent;
  const lines = [
    "Label Lantern",
    `Box: ${range.value} px · Available text width: ${original.ellipsis.clientWidth} px`,
    `Font: ${family}, ${style.getPropertyValue("--font-size")}, weight ${style.getPropertyValue("--font-weight")}`,
    `Padding per side: ${style.getPropertyValue("--padding-x")} horizontal, ${style.getPropertyValue("--padding-y")} vertical`,
  ];
  for (const panel of panels) {
    lines.push("", `${panel.name} (${panel.input.dir.toUpperCase()}): ${panel.input.value}`,
      `Wrap: ${panel.wrapStatus.textContent} · Single line: ${panel.ellipsisStatus.textContent}`);
  }
  return lines.join("\n");
}

function clearSummary() {
  summaryRevision++;
  copyStatus.textContent = "";
  summaryText.hidden = true;
  summaryText.value = "";
}

async function copySummary() {
  clearSummary();
  const revision = summaryRevision;
  const summary = previewSummary();
  try {
    await navigator.clipboard.writeText(summary);
    if (revision === summaryRevision) copyStatus.textContent = "Preview summary copied.";
  } catch {
    // A local file may have no clipboard API, or the user may decline access.
    if (revision !== summaryRevision) return;
    copyStatus.textContent = "Copy unavailable. Use your device’s Copy command on the selected text.";
    summaryText.value = summary;
    summaryText.hidden = false;
    summaryText.focus();
    summaryText.select();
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
  range.value = value;
  range.setAttribute("aria-valuetext", `${value} pixels`);
  workspace.style.setProperty("--label-width", `${value}px`);
  queueMeasurement();
}

// Allow partial entries while typing. On commit, clamp or restore the last valid value.
function bindNumber(input, apply) {
  let last = Number(input.defaultValue);
  function update(value) {
    last = value;
    apply(value);
  }
  function commit() {
    const value = input.valueAsNumber;
    input.value = Number.isFinite(value) ? Math.min(input.max, Math.max(input.min, Math.round(value))) : last;
    update(input.valueAsNumber);
  }
  input.addEventListener("input", () => {
    if (input.value !== "" && input.validity.valid) update(input.valueAsNumber);
  });
  input.addEventListener("change", commit);
  input.addEventListener("blur", commit);
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter") commit();
  });
  return (value) => {
    input.value = value;
    update(input.valueAsNumber);
  };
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

const updateWidth = bindNumber(number, setWidth);
range.addEventListener("input", () => updateWidth(range.valueAsNumber));

const styleDefaults = Array.from(styleControls, (control) => {
  function apply(value) {
    workspace.style.setProperty(`--${control.id}`, value);
    queueMeasurement();
  }
  if (control.type === "number") {
    const setNumber = bindNumber(control, (value) => apply(`${value}px`));
    return () => setNumber(control.defaultValue);
  }
  control.addEventListener("change", () => apply(control.value));
  return () => {
    control.selectedIndex = 0;
    apply(control.value);
  };
});

function resetStyle() {
  clearSummary();
  styleDefaults.forEach((restore) => restore());
}

document.querySelector("#copy-summary").addEventListener("click", copySummary);
workspace.addEventListener("input", clearSummary);
workspace.addEventListener("change", clearSummary);
document.querySelector("#reset-style").addEventListener("click", resetStyle);
window.addEventListener("resize", queueMeasurement);
exampleSelect.value = "0";
loadExample(examples[0]);
updateWidth(range.defaultValue);
resetStyle();
workspace.hidden = false;
