# Arief & Herlina Journey

A record of the story of Arief and Herlina, who met at Universitas Padjadjaran (Unpad) and resolved to commit to one another.

**[Open the site →](https://physarief78.github.io/Arief-and-Herlina-Journey/)**

## What's inside

The site opens on a cover and an introduction, with three chapters from the contents. Sakura petals and blossoms drift through the screens by day; in the last chapter, snow does.

1. **Cover** — *Arief & Herlina Journey* and a **Let's Get Started** button.
2. **Introduction** — a photograph from Benteng Vredeburg, Yogyakarta, a short introduction, and a list of contents.
3. **Chapter 1: A Commitment Letter** — a letter from Arief to Herlina, beside a 3D rose that blooms as it opens. Drag to turn it.
4. **Chapter 2: A Butterfly and a Rose** — an animated painting: the camera follows a swallowtail across the paper, pulls back as it lands on a red rose, and *For Beautiful Erlin — by Arief* writes itself beside it.
5. **Chapter 3: A Bouquet in the Snow** — night falls over the same landscape, and a bouquet of red roses turns slowly while dahlias and snow crystals drift down around it. Drag to turn it.

Some small touches:

- Click or tap anywhere, on any screen, for a burst of petals. They fly out in front of the page and then drift in behind it.
- Every screen has its own address: the root (cover), `main-page/` (introduction), `main-page/chapter-one/` and `main-page/chapter-two/`. GitHub Pages is static, so the tiny `index.html` stubs in those folders (and `404.html`, for a missing trailing slash) just redirect to the root page with `?view=...`, which then shows the right screen and tidies the address.
- Chapter 2 waits for a click or tap before it starts.
- There are no on-screen back buttons. The browser's or phone's own Back and Forward move between the screens, each with its own transition.
- The layout adapts to phones: the photo stacks above the words, and the letter sits below the rose.
- The page asks search engines not to index it (`robots.txt` and a robots meta tag).

## Run locally

Open `index.html` in a browser, or serve the folder:

```sh
python -m http.server
```

## Editing

`index.html` is generated. Edit `tools/template_present.html` (page text, styling, and interaction) or `tools/rose_geometry.js` (the rose), then rebuild from the repository root. The generator needs no Julia packages; it inlines the template, the rose geometry, and the vendored Three.js runtime into one `index.html`:

```sh
julia tools/rose_present.jl
node tools/verify_geometry.js
```

- **Change the photo:** replace `assets/journey.jpg`, and update its caption in the template's `.photo` figure.
- **Add an entry to the contents:** add another `.chapter` button inside the `.menu` in the template.
- **Chapter 2** is a standalone page, `chapters/butterfly-and-rose.html`, not generated. The landing page shows it full screen in a frame. Its message is set by `MESSAGE_LINE_1` and `MESSAGE_LINE_2` at the top of its script, and its handwriting font, Great Vibes, is bundled in `assets/fonts/` (SIL Open Font License, see `assets/fonts/OFL.txt`), so it works offline too.
- **Chapter 3** shares the page and the landscape of the other screens. `chapters/rose-bouquet.js` redraws the scenery for the night and runs the 3D scene; its words are in the template's `#bouquet` block. The bouquet, the dahlia, and the ten snow crystals are in `assets/rose-bouquet-data.js`, exported from the Julia model and loaded only when the chapter is opened.

`tools/build/golden.json` and `tools/build/rose_params.json` are committed fixtures, so the geometry check runs on GitHub with Node.js alone.

## Files

| File | Purpose |
|---|---|
| `index.html` | The generated site served by GitHub Pages |
| `assets/journey.jpg` | The photograph on the introduction page |
| `chapters/butterfly-and-rose.html` | Chapter 2, the butterfly-and-rose animation |
| `assets/fonts/` | Great Vibes handwriting font for Chapter 2, with its licence |
| `chapters/rose-bouquet.js` | Chapter 3, the night landscape and the bouquet scene |
| `assets/rose-bouquet-data.js` | The bouquet, dahlia, and snow crystals for chapter 3 |
| `robots.txt` | Asks search engines not to index the site |
| `tools/template_present.html` | Page structure, text, styling, and interaction |
| `tools/rose_geometry.js` | Browser-side rose geometry |
| `tools/rose_present.jl` | Generator and reference Julia geometry |
| `tools/verify_geometry.js` | Julia/JavaScript geometry consistency check |
| `tools/build/` | Fixtures for the geometry check |
| `tools/vendor/three.min.js` | Three.js runtime, inlined by the generator |
