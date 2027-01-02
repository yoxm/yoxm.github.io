# Zero Myth Lab

The Seasons 1–2 landing page for `yoxm.github.io` catalogs 21 free, client-side tools. Search by title, episode, problem, or tag, and narrow the results by category.

## Local use and GitHub Pages

Open `index.html` directly in a browser to use the directory over `file://`. Keep `styles.css`, `tools-data.js`, `app.js` and the entire `covers/` directory beside it. The directory and its search work offline. Opening a tool, YouTube or X navigates to the linked site in a new tab.

For GitHub Pages, place those four files and the covers directory in the root of the `yoxm.github.io` repository. In **Settings → Pages**, select **Deploy from a branch**, the publishing branch, and **`/ (root)`**. Keep any existing tool subdirectories or their separate project-site deployments in place. The hub needs no build step or package installation.

## Maintenance and validation

Edit the catalog in `tools-data.js`. The page loads it as a classic script before `app.js`, so Chrome and other browsers can load the same files directly from disk. All fonts are system fonts, and the only outbound links are the 12 tool destinations and the YouTube and X profiles. The CSP appears before the stylesheet and scripts and blocks programmatic network connections.

Run the dependency-free tests with Node.js 20 or later:

```sh
node tools_src/test_hub.mjs
```

The tests check the CSP and load order, permitted URLs, the catalog, and the category and search logic in a Node VM.

Search accepts episode numbers such as `EP1`, `EP01` or `Episode 1`. Press ⌘K or Ctrl+K to focus the search field, Escape to clear it, and Enter to open a single match. Category counts reflect the current query across the whole directory. A native topic selector works at all screen widths.

## Episode links and interactions

Append `#ep01` through `#ep12` to the hub address for a specific episode. The hash selects the corresponding experiment and tool. Copy URL copies the tool destination itself. The episode arrows cycle through matching results. Swipe on a cover or use left and right arrows. The first episode starts on a draggable cost comparison. Choose View cover to switch to swipe navigation.

Episode 02 reads language, screen dimensions and time zone only when the visitor presses Check this browser. The full auditor is a separate tool. The other mini demos illustrate a single assumption or comparison from each episode. The full tools handle detailed scenarios. Only saved episode IDs are persisted, in local storage when available.

Maintain headlines in STORIES in tools-data.js, and search phrases, SCENARIOS and CHECKS in app.js. Keep original 16:9 covers under covers/EPxx.jpg. The 12 cover images come from the episode production outputs. Test reduced motion, rapid switching, bookmark removal, empty results and the range controls in a browser after editing.
