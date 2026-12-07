# HamzaOS

My personal portfolio website for **SITE 1101: Principles of Information Systems**, designed to look and behave like a small desktop operating system.

**Live site:** https://humzus.github.io

Built with plain HTML, CSS and JavaScript (no frameworks, no build step) and hosted on GitHub Pages.

## Pages

| Page | File | What it does |
| --- | --- | --- |
| Home | `index.html` | A desktop with a welcome window (profile photo and short intro), a `system.info` window of quick facts and a `readme.txt` explaining how to use the site. |
| About | `about.html` | An interactive **terminal** (try `help`, `whoami`, `skills`, `education`) next to `About_Me.txt`, a readable version of the same information. |
| Projects | `projects.html` | A **file explorer** with Project 1, Project 2 (Hour of Code) and Project 3 (Robotics). Each project has a title, description, screenshot and tools used. Screenshots open in an image-viewer window. |
| 404 | `404.html` | A themed "file not found" window for broken links. |

The **top menu bar** is the navigation bar and the **taskbar** is the footer, with a GitHub icon linking to this repository.

## Features

- **Windows you can move.** Drag them by the title bar, minimize them to the taskbar, maximize them (double-click the title bar) or close them and reopen them from the desktop icons. Each of these is animated: windows pop in, shrink down into their taskbar button and slide when maximized.
- **Beginner-friendly terminal.** A clickable command menu, grouped into About me / Explore / Terminal, has a hint line that explains each command. As you type, ghost-text autocomplete appears (accept it with Tab or →). Typos and plain sentences get a "did you mean…?" suggestion. Command names in the output are clickable. It also has history (↑ / ↓), fake files (`ls`, `cat about.txt`), `cd projects` to navigate, and a few easter eggs. Commands can be shared as links, e.g. `about.html?run=whoami,skills`.
- **Guided tour.** A 15-step tutorial walks visitors through Home, About and Projects. A spotlight highlights what to click, and each step finishes when the visitor actually does it. Every step also has a *Do it for me* button. Finishing the tour unlocks every achievement. Start it from the **Tour** button in the menu bar, the Tutorial desktop icon or the `tour` command. First-time visitors are invited automatically.
- **Achievements (gamification).** Exploring the site unlocks 14 achievements, two of them secret. A toast pops up for each one, the trophy in the menu bar shows your progress, and it is saved in `localStorage`. Unlock everything and the terminal gives you root.
- **Responsive.** On phones the windows stack vertically and stay readable, and dragging is turned off.
- **Accessible.** It uses semantic landmarks (`header`/`nav`, `main`, `footer`), a skip link, keyboard-usable controls, visible focus styles and `prefers-reduced-motion` support.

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
│   ├── components/           window, achievements panel + toasts, boot screen, tour
│   └── pages/                styles used by a single page
└── js/
    ├── main.js               startOS(): boots the shared OS on every page
    ├── pages/                one entry script per HTML page
    ├── components/           shell (nav + footer), terminal, explorer, about panel,
    │                         tour engine + tour steps
    ├── core/                 window manager, achievements, events, icons, clock…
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

- Fonts: [Space Grotesk](https://fonts.google.com/specimen/Space+Grotesk) and [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) via Google Fonts
- GitHub mark: [GitHub logos](https://github.com/logos)
- Built with the help of an AI coding assistant (Claude Code). The full chat is submitted with the project, as the assignment requires.
