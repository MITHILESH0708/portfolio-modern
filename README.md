# Mithilesh P — Modern Portfolio

A responsive, animated portfolio for Mithilesh P, a Computer Science and Engineering student at S.A. Engineering College, Chennai.

Built with HTML, CSS, and vanilla JavaScript. No framework, dependency installation, or build step is required.

## Features

- Dark theme with lime accents and responsive layouts.
- Staggered hero lettering, layered parallax, moving typography, and masked heading reveals.
- A horizontal project gallery controlled by native vertical scrolling on sufficiently large screens.
- Word-by-word reading reveals, a sticky 3D skills display, and a drawing education timeline.
- Tilting project artwork, pointer spotlights, magnetic buttons, and an expanding contact section.
- An interactive code panel, accessible project links, and reading progress.
- Motion toggle that respects the system's reduced-motion preference.
- Keyboard-accessible Code and Output tabs and mobile navigation.
- Project, about, skills, education, and contact sections.
- Email and phone links, email copying, and Chennai local time.

## Preview locally

Open `index.html` in a browser, or serve this directory with a local static HTTP server. Clipboard copying requires a secure context such as HTTPS or localhost; a visible email address is shown if copying is unavailable.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Portfolio content and page structure |
| `styles.css` | Responsive styling and animations |
| `app.js` | Navigation, tabs, motion preferences, and contact interactions |
| `motion.css` | Scroll scenes, 3D decoration, and animation fallbacks |
| `motion.js` | Scroll choreography, viewport measurements, and pointer effects |
| `favicon.svg` | Browser tab icon |

## Editing and deployment

Edit `index.html` to update your profile, project links, skills, or education. Customize the base layout in `styles.css`, scroll effects in `motion.css` and `motion.js`, and core controls in `app.js`.

Upload these files to a static web host using the repository root as the output directory. This repository contains source code; creating it does not enable website hosting.

The code panel presents a short Python introduction; it does not execute arbitrary Python. Google Fonts loads with system-font fallbacks. Portfolio content remains readable without JavaScript.

## Motion and accessibility

Scroll effects use native CSS, requestAnimationFrame, IntersectionObserver, and the Web Animations API without animation-library dependencies. Native wheel and touch scrolling remain intact. Geometry is recalculated when the viewport, fonts, or tab layout changes, and the rendering loop stops when the scroll position settles or the page is hidden.

The project gallery pins only when the viewport can fit its complete stage. Smaller screens, shorter windows, motion-off mode, and system reduced-motion preferences use the ordinary project layout. Tabbing to a project in the horizontal gallery brings it into view. Split headings keep their accessible names, and animated paragraphs retain one complete screen-reader copy.

The motion toggle saves the visitor's preference locally. System reduced motion takes precedence, including changes made while the page is open.

The original profile content comes from [MITHILESH0708/portfolio](https://github.com/MITHILESH0708/portfolio). The data-analysis project links to the existing notebook there and is described according to its study-habits analysis.

## Verification

JavaScript parsing, HTML structure, navigation targets, unique IDs, ARIA references, and required local assets have been checked. Control-logic smoke tests cover saved motion preferences, system reduced motion, live preference changes, keyboard tabs, mobile navigation, and clipboard fallback. The local HTTP server returned 200. Visual layout and scroll rendering still need browser verification because the authoring browser could not access the local server.
