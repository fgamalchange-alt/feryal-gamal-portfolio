# Feryal Gamal — Portfolio

Personal portfolio website of Feryal Gamal, Senior Brand Designer.

A static site (plain HTML, CSS and JavaScript, no build step), made to be hosted on GitHub Pages.

## Files

- `index.html` — the whole one-page site: hero, selected work, about, services, contact
- `styles.css` — all styling (black & white, Archivo + Instrument Serif from Google Fonts)
- `script.js` — fits the hero name to the page width, scroll reveals, mobile menu
- `assets/work/` — project cover images
- `assets/favicon.svg` — browser tab icon

## Updating a project

Each project is one `<article class="project">` block in `index.html`.
Change the image in `assets/work/`, then edit the name, place, one-line description and tags.
All cards are the same size (two per row, 3:2 covers); their order in the file is the order on the page.

## Arabic and dark mode

The header has two buttons on every page: **ع / EN** switches the language, and the half-filled circle switches light / dark.
Both choices are remembered in the browser (`localStorage`: `fg-lang`, `fg-theme`); the site opens in English and light by default.

- Every translated element carries its Arabic in a `data-ar` attribute, next to the English text, e.g.
  `<p class="p-lead" data-ar="فخامة تتحدث بهدوء…">Luxury that speaks softly…</p>`.
  When you change English text, change its `data-ar` too. Brand names (Sewal, Mawlo…) stay in Latin, as in their logos.
- Arabic switches the page to right-to-left and uses IBM Plex Sans Arabic (and Amiri for the italic accents).
- Dark mode only swaps the colour variables at the top of `styles.css` (`:root[data-theme="dark"]`).
