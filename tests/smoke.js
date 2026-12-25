"use strict";

(async () => {
  const find = (selector) => document.querySelector(selector);
  const settled = () => new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });

  async function change(selector, value, event = "input") {
    const control = find(selector);
    control.value = value;
    control.dispatchEvent(new Event(event, { bubbles: true }));
    await settled();
  }

  const failures = [];
  function check(condition, message) {
    if (!condition) failures.push(message);
  }

  function checkWidth(expected) {
    const boxes = [...document.querySelectorAll(".sample-box")];
    check(boxes.length === 4 && boxes.every((box) => box.getBoundingClientRect().width === expected),
      `All four boxes should be ${expected} px wide.`);
    check(Number(find("#width-number").value) === expected && Number(find("#width-range").value) === expected,
      `Both width controls should read ${expected} px.`);
  }

  const panels = [...document.querySelectorAll("[data-panel]")];
  const original = panels[0];
  const translation = panels[1];
  const wrap = (panel) => panel.querySelector("[data-wrap-status]").textContent;
  const fit = (panel) => panel.querySelector("[data-ellipsis-status]").textContent;

  await change("#width-range", "80");
  checkWidth(80);
  const samples = [...document.querySelectorAll(".sample")];
  const typography = find(".advanced");
  check(!typography.open, "Advanced typography should start collapsed.");
  typography.querySelector("summary").click();
  check(typography.open, "The advanced font controls should expand.");
  await change("#original-text", "Test");
  await change("#font-family", "monospace", "change");
  await change("#font-size", "18");
  await change("#font-weight", "700", "change");
  typography.querySelector("summary").click();
  await change("#padding-x", "0");
  await change("#padding-y", "12");
  check(samples.every((sample) => {
    const style = getComputedStyle(sample);
    return style.fontFamily.startsWith("monospace") && style.fontSize === "18px" &&
      style.fontWeight === "700" && getComputedStyle(sample.parentElement).paddingTop === "12px";
  }), "Style changes should apply to both previews of both labels.");
  check(fit(original) === "Fits" && wrap(original) === "1 line" && find("#text-width").textContent === "78 px for text",
    "A short label should fit with no side padding.");

  await change("#padding-x", "28");
  checkWidth(80);
  check(samples.every((sample) => sample.clientWidth === 22) && find("#text-width").textContent === "22 px for text",
    "Side padding should reduce text space without changing the box width.");
  check(wrap(original).includes("Wraps") && fit(original) === "Truncated",
    "Extra padding should trigger separate wrapping and truncation warnings.");
  await change("#font-size", "100", "change");
  await change("#padding-x", "-1", "change");
  await change("#padding-y", "", "change");
  check(find("#font-size").value === "64" && find("#padding-x").value === "0" && find("#padding-y").value === "12",
    "Style fields should clamp out-of-range values and restore empty entries.");

  find("#reset-style").click();
  await settled();
  checkWidth(80);
  check(find("#original-text").value === "Test" && find("#example").value === "custom" &&
    find("#font-family").value === "system-ui" && find("#font-weight").value === "400" &&
    find("#font-size").value === "16" && find("#padding-x").value === "10" && find("#padding-y").value === "7" &&
    fit(original) === "Fits" && wrap(original) === "1 line",
    "Reset style should restore preview defaults without replacing labels or changing width.");

  await change("#original-text", "W".repeat(80));
  check(Number.parseInt(wrap(original), 10) > 1 && fit(original) === "Truncated",
    "A long unbroken label should wrap and truncate at 80 px.");

  for (const [text, description] of [
    ["", "Blank input"], [" \t ", "Collapsible whitespace"], ["\u200b", "A zero-width space"], ["\ufe0f", "A variation selector alone"],
  ]) {
    await change("#original-text", text);
    check(wrap(original) === "Empty" && fit(original) === "Empty", `${description} should be empty.`);
  }
  await change("#original-text", "\u00a0".repeat(40));
  check(Number.parseInt(wrap(original), 10) > 1 && fit(original) === "Truncated",
    "Nonbreaking spaces take up room and should wrap and truncate.");

  await change("#original-text", "क्".repeat(25) + "क");
  const wrapPreview = original.querySelector(".sample-wrap");
  if (wrapPreview.scrollWidth > wrapPreview.clientWidth) {
    check(wrap(original).includes("Overflows") && getComputedStyle(wrapPreview).overflowX === "clip",
      "An unbreakable grapheme should stay inside the box and report overflow.");
  }

  const arabic = [...find("#example").options].find((option) => option.textContent.endsWith("Arabic"));
  await change("#example", arabic.value, "change");
  for (const [selector, panel, mark, label] of [
    ["#original-text", original, "\u0301", "Original"],
    ["#translation-text", translation, "\u0651", "Translation"],
  ]) {
    await change(selector, mark);
    check(wrap(panel) !== "Empty" && fit(panel) !== "Empty" &&
      find("#announcements").textContent.includes(`${label}:`),
      `${label}: a visible combining mark should have preview statuses and a fit announcement.`);
  }
  await change("#translation-text", "إعدادات الحساب ".repeat(10));
  check(fit(translation) === "Truncated" && getComputedStyle(translation.querySelector(".sample-ellipsis")).direction === "rtl",
    "A long Arabic label should truncate in RTL at 80 px.");

  await change("#width-number", "79", "change");
  checkWidth(80);
  await change("#width-number", "450", "change");
  checkWidth(400);
  await change("#original-text", "A");
  await change("#translation-text", "ب");
  check(fit(original) === "Fits" && fit(translation) === "Fits", "Short LTR and RTL labels should fit at 400 px.");

  const root = document.documentElement;
  if (innerWidth >= 320 && innerWidth <= 375) {
    const previousSize = root.style.fontSize;
    const tracks = [...document.querySelectorAll(".preview-track")];
    const [first, ...others] = tracks;
    try {
      for (const fontSize of ["200%", "40px"]) {
        root.style.fontSize = fontSize;
        await change("#width-range", "400");
        checkWidth(400);
        check(root.scrollWidth === root.clientWidth, `The page should reflow at a ${fontSize} root font size.`);
        check(tracks.every((track) => track.scrollWidth > track.clientWidth && track.tabIndex === 0),
          `Each wide preview should be keyboard-scrollable at a ${fontSize} root font size.`);

        const firstPosition = first.scrollLeft;
        const otherPositions = others.map((track) => track.scrollLeft);
        first.scrollLeft = firstPosition ? 0 : 40;
        check(first.scrollLeft !== firstPosition && others.every((track, index) => track.scrollLeft === otherPositions[index]),
          `Scrolling a preview should leave the others in place at a ${fontSize} root font size.`);
        first.scrollLeft = firstPosition;
      }
    } finally {
      root.style.fontSize = previousSize;
      await change("#width-range", "400");
    }
  }

  // Never read or overwrite the user's clipboard when running these checks.
  const clipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
  const mockClipboard = (value) => Object.defineProperty(navigator, "clipboard", { configurable: true, value });
  const copy = find("#copy-summary");
  const fallback = find("#summary-text");
  const status = find("#copy-status");
  try {
    let copied;
    mockClipboard({ writeText: async (text) => { copied = text; } });
    await change("#font-family", "monospace", "change");
    await change("#font-size", "18");
    await change("#font-weight", "700", "change");
    await change("#padding-x", "12");
    await change("#padding-y", "4");
    await change("#width-number", "120", "change");
    await change("#original-text", "<Save>");
    check(copied === undefined && fallback.hidden, "Editing must not copy or expose a summary.");

    // Copy in the same frame as a change that makes the translation truncate.
    const label = find("#translation-text");
    label.value = "إدارة إعدادات الحساب";
    label.dispatchEvent(new Event("input", { bubbles: true }));
    copy.click();
    await settled();
    check(fit(translation) === "Truncated" && copied === [
      "Label Lantern",
      "Box: 120 px · Available text width: 94 px",
      "Font: Monospace, 18px, weight 700",
      "Padding per side: 12px horizontal, 4px vertical",
      "", "Original (LTR): <Save>",
      `Wrap: ${wrap(original)} · Single line: ${fit(original)}`,
      "", `Translation (RTL): ${label.value}`,
      `Wrap: ${wrap(translation)} · Single line: ${fit(translation)}`,
    ].join("\n"), "Copy should include both labels and their latest settings and results.");
    check(fallback.hidden && status.textContent.includes("copied"), "Successful copy should be announced.");

    for (const api of [undefined, { writeText: async () => { throw new Error("Access denied"); } }]) {
      mockClipboard(api);
      copy.click();
      await settled();
      check(!fallback.hidden && fallback.readOnly && fallback.value === copied &&
        document.activeElement === fallback && fallback.selectionStart === 0 &&
        fallback.selectionEnd === copied.length && status.textContent.includes("selected"),
        "Unavailable or rejected clipboard access should select the entire summary for manual copying.");
    }
    await change("#original-text", "");
    check(fallback.hidden && !fallback.value && !status.textContent, "Edits should clear stale copy feedback.");
  } finally {
    if (clipboard) Object.defineProperty(navigator, "clipboard", clipboard);
    else delete navigator.clipboard;
  }

  if (failures.length) throw new Error(failures.join("\n"));
  console.info("Label Lantern checks passed. Reload to restore the starting example.");
})();
