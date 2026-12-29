# Zero Myth Lab

The Season 1 landing page for `yoxm.github.io` catalogs 11 free, client-side tools. Search by title, episode, problem, or tag, and narrow the results by category.

## Local use and GitHub Pages

Open `index.html` directly in a browser to use the directory over `file://`. Keep `styles.css`, `tools-data.js`, and `app.js` beside it. The directory and its search work offline. Opening a tool or the YouTube channel navigates to the linked site in a new tab.

For GitHub Pages, place those four files in the root of the `yoxm.github.io` repository. In **Settings → Pages**, select **Deploy from a branch**, the publishing branch, and **`/ (root)`**. Keep any existing tool subdirectories or their separate project-site deployments in place. The hub needs no build step or package installation.

## Maintenance and validation

Edit the catalog in `tools-data.js`. The page loads it as a classic script before `app.js`, so Chrome and other browsers can load the same files directly from disk. All fonts are system fonts, and the only outbound links are the 11 tool destinations and the channel link. The CSP appears before the stylesheet and scripts and blocks programmatic network connections.

Run the dependency-free tests with Node.js 20 or later:

```sh
node tools_src/test_hub.mjs
```

The tests check the CSP and load order, permitted URLs, the catalog, and the category and search logic in a Node VM.
