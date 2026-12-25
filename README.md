# Label Lantern

Label Lantern compares an original UI label and its translation at the same width. Each label has a wrapping preview with a line count and a single-line preview that shows an ellipsis when the text is truncated.

## Run locally

Open `index.html` in a modern browser with JavaScript enabled. You can double-click the file or run this from the project folder in PowerShell.

```powershell
Start-Process .\index.html
```

There is no installation, build step, or local server. The app makes no network requests, collects no analytics, and does not save input. Reloading restores the first example and its starting width.

## Use the comparison

1. Choose an English/Hindi or English/Arabic example, or edit the labels directly. Choosing an example replaces both labels and sets their text directions.
2. Drag the width slider or enter a width from 80 to 400 CSS pixels. The width includes the preview frame and padding. Both labels and preview modes share it.
3. Set each label to left-to-right (LTR) or right-to-left (RTL). Hindi uses LTR. The Arabic example shows RTL and places the ellipsis at the left edge when truncated.
4. Compare the wrap line count with the single-line **Fits** or **Truncated** indicator. On narrow screens the panels stack. If the chosen box is wider than its preview area, scroll inside that preview to see the full box.

The browser measures the rendered text using available system fonts. Fit can vary with the operating system, font availability, and browser settings.

## Contribute

- Edit `index.html` for the interface, `styles.css` for the layout and preview styles, and `app.js` for behavior and built-in examples. Keep the app dependency-free and usable from a local file.
- With Node.js and Git available, run `node --check app.js` and `git diff --check` from the project folder.
- In a browser, check that all four boxes visibly match at 80 and 400 px. At 80 px the notification example should show ellipses on the right and both single-line badges should read **Truncated**. At 400 px both badges should read **Fits**. Load the Arabic example and repeat the check, looking for the ellipsis on the left of the translation at 80 px.
- Edit both labels and try an empty label and a long unbroken word. Check that line counts and truncation update as you drag the slider or type a width. Use Tab and arrow keys to try the slider and direction controls. At a narrow viewport, try 400 px and confirm the preview regions scroll independently while the page fits the screen. Reload with the browser offline to confirm the examples still work.

[MIT License](LICENSE)
