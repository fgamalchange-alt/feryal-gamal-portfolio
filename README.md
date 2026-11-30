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
Add `is-wide` to an article's class to make its card the wide one in its row.
