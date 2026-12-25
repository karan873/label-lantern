# Label Lantern

Compare an original UI label and its translation at the same width. The wrap preview counts lines and flags text that is too wide to wrap. The single-line preview shows an ellipsis when text is cut off.

This README describes the current development version on `main`. Copy preview summary was added after the v0.2.0 tag. For release-specific features, see the release notes.

## Download and open

The [latest release](https://github.com/karan873/label-lantern/releases/latest) includes a portable ZIP and an optional unsigned Windows installer. For the ZIP, extract all files and open `index.html`. Windows may warn about the installer. You can use the ZIP without installing anything.

To try the current development version instead, use GitHub's repository ZIP.

1. On the [GitHub repository](https://github.com/karan873/label-lantern), open **Code** and choose **Download ZIP**.
2. Extract the ZIP. On Windows, right-click the ZIP and choose **Extract All**.
3. Open `index.html` inside the extracted folder in a browser with JavaScript enabled.

Label Lantern runs directly from the file. It needs no installation, server, or build step. The app makes no network requests and keeps edits in the tab until you reload.

To remove the ZIP version, close the browser tab and delete the extracted folder. For the per-user Windows installation, use **Settings → Apps → Installed apps → Label Lantern → Uninstall**.

## Use the previews

- Choose an English/Hindi or English/Arabic example, or edit the labels. Choosing an example replaces both labels and resets their directions.
- Set a shared width of 80–400 CSS pixels with the slider or number field. The text width shown beside **Box width** excludes the border and padding.
- Set font size (8–64 px) and side and vertical padding (0–32 px per edge) for all four previews. Open **Advanced typography** to choose a font family and weight. **Reset style** keeps your labels, directions and box width.
- To see the effect of padding, try “Test” at 80 px with 18 px monospace text. Increasing side padding from 0 to 28 px leaves little room for text. **Wraps** means the label takes multiple lines. **Overflows** means even wrapping leaves text outside the box. **Truncated** applies to the single-line version.
- Choose LTR or RTL for each label. Hindi uses LTR. In RTL, the ellipsis appears on the left.
- On narrow screens, the panels stack. Scroll inside a preview when its box is wider than the available space. You can also focus a scrollable preview and use the arrow keys.

The previews use local fonts. If the chosen font, weight or characters are unavailable, the browser can substitute another font or weight. Line breaks and fit can vary across browsers, devices, and the UI you are checking.

## Share a preview

Choose **Copy preview summary** below the previews. The plain text includes both labels and directions, the box and available text widths, font settings, padding, and the wrap and single-line results you see. It reports the selected font, which may differ from the fallback font used by your browser.

If the browser blocks clipboard access, the summary appears selected in a read-only field. Use Ctrl+C, Command+C or your device’s Copy command. Review both labels before pasting into an issue or discussion. The app never sends the summary anywhere. After editing the preview, copy again for updated results.

## Contribute and test

Keep the app usable from `index.html` with its local CSS and JavaScript. With Node.js and Git available, run `node --check app.js`, `node --check tests/smoke.js`, and `git diff --check`.

Open `index.html` and run the following command in the developer console.

```js
document.head.append(Object.assign(document.createElement("script"), { src: "tests/smoke.js" }));
```

Repeat at a 320 px viewport to check that the page reflows and the previews scroll independently at 200% text size and with a 40 px root font. The checks edit the labels and width. Reload to restore the starting example.

For a manual check, use Tab and the arrow keys to reach and operate the controls. Try the Arabic example at 80 px, scroll a 400 px preview on a narrow screen, and reload with the browser offline.

[MIT License](LICENSE)
