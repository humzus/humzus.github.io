# HamzaOS

My personal portfolio website for **SITE 1101: Principles of Information Systems**, designed to look and behave like a small desktop operating system.

**Live site:** https://humzus.github.io

Built with plain HTML, CSS and JavaScript (no frameworks, no build step) and hosted on GitHub Pages.

## Design

The look is a *Swiss poster*: off-white paper, black and one signal red, laid out on a 12-column grid. One typeface, **Inter Tight**, does everything: huge, bold and tight for your name and headings, plain for the interface. **Geist Mono** is used only inside the terminal. Windows are poster panels with a 2px black frame and a hard offset shadow; the focused one gets a black title bar. The backdrop is a red circle with the clock inside it. Every colour is a CSS variable in `css/base.css`.

## Pages

| Page | File | What it does |
| --- | --- | --- |
| Home | `index.html` | The desktop: a Welcome window (photo and short intro) and a Quick facts window. |
| About | `about.html` | An interactive **terminal** next to `About_Me.txt`, a readable version of the same information split into tabs (Bio, Education, Experience, Skills, More). |
| Projects | `projects.html` | A **file explorer** with Project 1, Project 2 (Hour of Code) and Project 3 (Robotics). Each has a title, description, screenshot and tools. Screenshots open in an image viewer. |
| 404 | `404.html` | A "file not found" window for broken links. |

The **top menu bar** is the navigation bar and the **taskbar** is the footer, with a GitHub icon linking to this repository.

## Features

- **Windows.** Drag them by the title bar, minimize them to the taskbar, maximize them (double-click the title bar), or close them and reopen them from the desktop icons. Every action is animated.
- **Terminal for beginners.** A row of plain questions ("Who are you?", "Skills", …) sits under the terminal. Clicking one *types* the real command, so visitors learn it as they watch. Typing gets ghost-text autocomplete (accept it with Tab or →), typos get "did you mean…?", and command names in the output are clickable. Commands can be shared as links, e.g. `about.html?run=whoami,skills`.
- **Guided tour.** A 15-step tour covers all three pages. A spotlight shows what to click, and each step finishes when the visitor does it. **Back** and **Do it for me** buttons are on every step. Finishing the tour unlocks every achievement. Start it from **Tour** in the menu bar or with the `tour` command. First-time visitors are invited.
- **Achievements.** There are 14 achievements, two of them secret, saved in `localStorage`. Unlock everything and the terminal gives you root.
- **Arcade mode.** The Konami code (↑ ↑ ↓ ↓ ← → ← → B A) switches the whole OS to a black-and-phosphor theme with CRT scanlines. Enter it again to switch back.
- **Sound effects.** Small sounds for windows, typing, achievements and the tour are synthesized live with the Web Audio API, so there are no audio files. The speaker button in the menu bar mutes them.
- **Responsive and accessible.** Windows stack on phones. The site uses semantic landmarks, a skip link, keyboard-friendly tabs and controls, visible focus and `prefers-reduced-motion` support.

## Project structure

```
├── index.html, about.html, projects.html, 404.html
├── assets/
│   ├── favicon.svg
│   └── images/               profile photo and project screenshots
├── css/
│   ├── main.css              entry file: imports the shared styles below
│   ├── base.css              design tokens (colours, fonts), reset, buttons
│   ├── layout/shell.css      wallpaper, menu bar, desktop icons, taskbar
│   ├── components/           window, achievements + toasts, boot screen, tour
│   └── pages/                styles used by a single page
└── js/
    ├── main.js               startOS(): boots the shared OS on every page
    ├── pages/                one entry script per HTML page
    ├── components/           shell (nav + footer), terminal, explorer, about panel,
    │                         tour engine + tour steps
    ├── core/                 window manager, achievements, sound, theme, events…
    └── data/                 ALL site content: profile, projects, achievements
```

### How it fits together

- **Content is separate from code.** Personal details live in `js/data/profile.js` and projects in `js/data/projects.js`. The Home page, the About panel and the terminal all read from the same data, so editing one file updates every page.
- **The navigation and footer are defined once,** in `js/components/shell.js`, and rendered into every page.
- **Modules talk through events** (`js/core/events.js`). For example, the window manager announces `window:close` and the achievements module listens for it, so neither depends on the other.
- **Each HTML page loads one script** from `js/pages/`. That script renders the page's content and then calls `startOS()`.

## Editing the content

1. **About me:** edit `js/data/profile.js`. Anything in `[square brackets]` is a placeholder.
2. **Projects:** edit `js/data/projects.js`. Add a project by adding another object to the list.
3. **Images:** put photos in `assets/images/` (projects in `assets/images/projects/`) and update the paths in the data files.

## Running locally

ES modules don't load from `file://`, so serve the folder over HTTP. Any one of these works:

- VS Code **Live Server** extension: right-click `index.html` → *Open with Live Server*
- `python -m http.server` in the project folder, then open http://localhost:8000

## Credits

- Fonts: [Inter Tight](https://fonts.google.com/specimen/Inter+Tight) and [Geist Mono](https://fonts.google.com/specimen/Geist+Mono) via Google Fonts
- GitHub mark: [GitHub logos](https://github.com/logos)
- Built with the help of an AI coding assistant (Claude Code). The full chat is submitted with the project, as the assignment requires.
