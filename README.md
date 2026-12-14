# Mithilesh P — Modern Portfolio

A responsive, animated portfolio for Mithilesh P, a Computer Science and Engineering student at S.A. Engineering College, Chennai.

Built with HTML, CSS, and vanilla JavaScript. No framework, dependency installation, or build step is required.

## Features

- Dark theme with lime accents and responsive layouts.
- Scroll reveals, hover effects, a subtle interactive code panel, and reading progress.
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
| `favicon.svg` | Browser tab icon |

## Editing and deployment

Edit `index.html` to update your profile, project links, skills, or education. Customize colors and layout in `styles.css` and interactions in `app.js`.

Upload these files to a static web host using the repository root as the output directory. This repository contains source code; creating it does not enable website hosting.

The code panel presents a short Python introduction; it does not execute arbitrary Python. Google Fonts loads with system-font fallbacks. Portfolio content remains readable without JavaScript.

The original profile content comes from [MITHILESH0708/portfolio](https://github.com/MITHILESH0708/portfolio). The data-analysis project links to the existing notebook there and is described according to its study-habits analysis.

## Verification

JavaScript syntax, internal navigation targets, unique HTML IDs, ARIA references, and required local assets have been checked. Browser layout and interaction testing could not be completed in the authoring environment.
