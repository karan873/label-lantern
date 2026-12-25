# Label Lantern

Compare an original UI label and its translation at the same width. The wrap preview counts lines and flags text that is too wide to wrap. The single-line preview shows an ellipsis when text is cut off.

## Download and open

1. On the [GitHub repository](https://github.com/karan873/label-lantern), open **Code** and choose **Download ZIP**.
2. Extract the ZIP. On Windows, right-click the ZIP and choose **Extract All**.
3. Open `index.html` inside the extracted folder in a browser with JavaScript enabled.

Label Lantern runs directly from the file. It needs no installation, server, or build step. The app makes no network requests and keeps edits in the tab until you reload.

To remove Label Lantern, close its browser tab and delete the extracted folder. You can delete the downloaded ZIP too.

## Use the previews

- Choose an English/Hindi or English/Arabic example, or edit the labels. Choosing an example replaces both labels and resets their directions.
- Set a shared width of 80–400 CSS pixels, including the frame and padding. Use the slider or type a whole number.
- Choose LTR or RTL for each label. Hindi uses LTR. In RTL, the ellipsis appears on the left.
- On narrow screens, the panels stack. Scroll inside a preview when its box is wider than the available space. You can also focus a scrollable preview and use the arrow keys.

The previews use system fonts and fixed styling. Line breaks and fit can vary across browsers, devices, and the UI you are checking.

## Contribute and test

Keep the app usable from `index.html` with its local CSS and JavaScript. With Node.js and Git available, run `node --check app.js`, `node --check tests/smoke.js`, and `git diff --check`.

Open `index.html` and run the following command in the developer console.

```js
document.head.append(Object.assign(document.createElement("script"), { src: "tests/smoke.js" }));
```

Repeat at a 320 px viewport to check that the page reflows and the previews scroll independently at 200% text size and with a 40 px root font. The checks edit the labels and width. Reload to restore the starting example.

For a manual check, use Tab and the arrow keys to reach and operate the controls. Try the Arabic example at 80 px, scroll a 400 px preview on a narrow screen, and reload with the browser offline.

[MIT License](LICENSE)
