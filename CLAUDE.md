# CLAUDE.md: HamzaOS (SITE 1101 portfolio)

Context for a new Claude Code chat working on this repo. Read it fully before changing anything.

## The project

- **What:** Hamza Hamzayev's (GitHub: `humzus`) individual portfolio for the course SITE 1101 (Fall 2026, Project 04). He studies Electrical and Electronics Engineering at ADA University (2026–2030).
- **Live site:** https://humzus.github.io. Repo: `humzus/humzus.github.io` (public). It is served by GitHub Pages from `main` at the repo root; every push to `main` deploys.
- **Assignment brief:** `D:\Downloads\SITE_1101_Fall_2026_Project_04_Individual_Instructions_v0.pdf`. Re-read its grading checklist before claiming anything is "done". Key requirements:
  - Project 1 needs a title, a description and an image.
  - No missing images.
  - Several meaningful commits.
  - Clean, modular code and a README.
  - Text must not read like generic AI writing.
  - The AI chat must be exported and submitted.
- **Concept: "HamzaOS".** The website is a desktop operating system:
  - **Menu bar** = site navigation.
  - **Taskbar** = footer, with a GitHub link.
  - Pages hold draggable windows (minimize, maximize, close).
  - Exploring unlocks **achievements**, which earn the course's gamified bonus.
  - A **guided tour** walks visitors through the site and unlocks every achievement.

## Tech and conventions

- Plain HTML, CSS and JavaScript (ES modules). No framework, no build step, no npm.
- **Content is data:** all personal text is in `js/data/profile.js`, projects are in `js/data/projects.js`, and nav and site settings are in `js/data/site.js`. Change content there, never in the HTML or components.
- Modules talk through a small event bus (`js/core/events.js`: `emit` and `on`; real event names get a `hamzaos:` prefix). Modules don't import each other just to react to events.
- **Git workflow (the user requires this; the commit history is graded):**
  - Make one commit per real step, with a descriptive message: subject line plus a bullet body.
  - End every commit message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
  - Push to `main` once the work is checked.
  - `.gitattributes` forces LF line endings.
- **Writing for the site:**
  - Short, plain and specific.
  - No marketing filler and no "AI-sounding" sentences.
  - Don't invent personal facts. If you have to fill a gap, tell the user exactly what you made up.

## File structure

```
index.html  about.html  projects.html  404.html   one HTML file per page; <body data-page="…">
.nojekyll                                          serve files as-is on GitHub Pages
css/
  main.css            Google Fonts import + @imports of base, shell, components
  base.css            design tokens (:root), reset, .label/.display, .btn, .tag,
                      Arcade theme tokens, .arcade-hint
  layout/shell.css    menu bar, wallpaper (grid + red circle + clock), desktop icons, taskbar
  components/         window.css, achievements.css (panel + toasts), boot.css, tour.css
  pages/              home.css, about.css (About_Me.txt), about-build.css (the PC game),
                      projects.css, not-found.css (linked per page)
js/
  main.js             startOS(page): renderShell → initSound → initThemeHint → hydrateIcons
                      → initClock → initWindows → await boot → initAchievements → initTour
  pages/              one entry script per page; renders content, then calls startOS()
  components/
    shell.js          menu bar (numbered nav), wallpaper, taskbar markup
    pc-build.js       Build_Me.exe, the About game: drag/click parts into a PC case,
                      each shows a profile section; Power on shows the bio.
                      Emits build:install, build:power; "Take it apart" resets
    about-panel.js    About_Me.txt tabs (Bio, Education, Skills, More); emits about:tab
    profile-sections.js  HTML for bio, education, skills, interests, links (shared
                      by pc-build.js and about-panel.js)
    explorer.js       Projects file explorer + project view, hash routing (#logic-gates), photo thumbnails
    tour.js           tour engine (card, spotlight ring, Back, "Do it for me", gating)
    tour-steps.js     the 16 tour steps
  core/
    windows.js        window manager (drag, focus, minimize/maximize/close, taskbar buttons,
                      animations, numbered title bars, data-focus)
    achievements.js   rules + persistence + toasts (notify) + Konami code
    sound.js          Web Audio synthesized sounds + mute toggle
    theme.js          Arcade theme toggle + the "Switch back" hint in the menu bar
    boot.js           first-visit boot screen;  clock.js;  icons.js (inline SVG icons);
                      dom.js (escapeHTML, visibleLinks);  events.js
  data/               profile.js, projects.js, site.js, achievements.js,
                      build.js (game parts: which section each shows, slot position)
assets/
  favicon.svg         red dot
  images/profile.svg  placeholder portrait
  images/projects/    project photos (JPG): logic-gates-1/2, hour-of-ai-class, robotics-ev3
```

localStorage keys:
- `hamzaos:progress:v1`: achievements, plus pages, tabs and projects seen.
- `hamzaos:tour:v1`: `{status, step, completed[]}`.
- `hamzaos:theme`: `'arcade'` or absent.
- `hamzaos:sound`: the mute setting.

## Design: "Swiss poster" (current, chosen by the user)

- **Colours** (tokens in `css/base.css`; always use the variables, never hard-coded colours):
  - paper `#f3f2ee`, the background and window surfaces;
  - ink `#111111`, for text, 2px rules and the active title bar;
  - red `#e3241b` (`--accent`), the only accent;
  - muted `#8a8984`;
  - soft line `rgba(17,17,17,.15)`.
- **Font:** **Inter Tight** only, from Google Fonts.
  - Display text is big, weight 700–800, with tight letter-spacing (about −0.045em to −0.06em).
  - Interface text is 12–15px, weight 500–700, sentence case.
  - There is no monospace web font any more. `--font-mono` is a system stack, used only for the `<kbd>` in the Arcade hint.
- **Style rules:**
  - `--radius: 0` everywhere.
  - Windows are poster panels: a 2px black frame, a hard offset shadow (`--shadow-rest` 5px; the active window gets `--shadow` 10px), and numbered title bars ("01 Welcome"). The active window's title bar is black.
  - The menu bar is numbered: "01 Home, 02 About, 03 Projects". The current page has a red number and a black underline.
  - The red dot is the HamzaOS mark (`.dot`): in the menu bar, the taskbar, the boot screen and the favicon.
  - The backdrop is a faint 12-column grid plus a big red circle on the right, with the clock inside it in paper colour.
  - On Home, the name "Hamza Hamzayev." is the poster headline (an `h1`). Its red full stop is a secret achievement.
  - Buttons: primary is red and turns black on hover; secondary is a 2px black outline. No arrow icons in buttons.
- **The user rejected these, so don't bring them back:**
  - small uppercase monospace labels ("HELLO, I'M");
  - "→" arrows in buttons;
  - pill tags and chips everywhere;
  - generic line-icon looks;
  - dark navy with teal or marigold (it looked like the much-copied brittanychiang.com template, "vibecoded/cheap");
  - the formal serif (Instrument Serif);
  - the earlier "paper & ink" cobalt look;
  - busy screens.

  The user cares a lot about the site *not* looking AI-generated. For big visual changes, show a mockup image first (render an HTML mockup to PNG; see Testing) and wait for approval.
- **Arcade mode** (secret): the Konami code ↑↑↓↓←→←→BA switches the theme.
  - The theme is a token swap under `:root[data-theme="arcade"]`: lime on black, magenta accent, scanlines.
  - Each HTML `<head>` has an inline script that applies the saved theme without a flash.
  - While Arcade mode is on, a "Switch back" hint shows in the menu bar.

## Features (finished and live)

- **Pages:**
  - **Home:** name poster, Welcome window (photo, tagline, buttons), Quick facts (a numbered list).
  - **About:** opens on **Build_Me.exe**, a game (user request): build a PC from six parts (CPU = Education, RAM = Skills, GPU = Gaming, Sound card = Music, Wi-Fi card = AI literacy, PSU = Sports), then Power on shows the bio. **About_Me.txt** (tabs) stays as the plain reading view; it starts closed (`data-state="closed"`) and opens from "Skip the game" or its desktop icon. The interactive terminal was **removed on purpose**, because the user found it too complicated. Don't re-add it.
  - **Projects:** a file explorer (sidebar, cards, project view with an image viewer window). Real content, from the user: Logic Gates (NPN transistor gates on a breadboard), Hour of AI (a MakeCode class at the R. Dadashov school in Sütəmurdov village, Lankaran), Robotics (LEGO EV3 path following in JavaScript). All three were SITE 1101 (Principles of Information Systems) team projects, Team 36. Each project has an `images` list; with more than one image, thumbnails under the big photo switch it. No dates are shown (the user didn't give any). The user still wants to add a photo of the team outside the school sign to Hour of AI.
  - **404:** its own page.
- **Window manager:**
  - Dragging works only on screens ≥900px; on mobile, windows stack.
  - Open, close, minimize and restore animations. Minimizing animates towards the window's taskbar button.
  - A window with `data-focus` starts in front (Welcome on Home).
- **15 achievements** (`js/data/achievements.js`), two of them secret:
  - Hello World, Tourist, Interior Designer, Out of Sight, Go Big, Clean Desk, Assembler (build the PC and power it on), Page Turner, Bookworm, Code Reviewer, Shutterbug, Source Seeker;
  - secrets: Full Stop and Arcade Mode;
  - Root Access, for unlocking all the others.
  - Toasts appear at the top centre; the panel opens from "Achievements N/15" in the menu bar.
- **Guided tour** (16 steps across all three pages):
  - It offers itself to first-time visitors and also starts from "Tour" in the menu bar.
  - A **Back** button; "Do it for me" performs the step's action.
  - **Gating:** a task step shows Next only after the visitor does the task *during this tour*. `unlock()` emits `achievement:earn` every time, even for achievements already unlocked.
  - Count steps (tabs read, projects opened) count only what happens during the step.
  - Finished steps are remembered, so Back never locks the visitor out.
- **Sound effects:** Web Audio synthesis, with a mute toggle in the menu bar. Sound plays only after the visitor's first interaction.
- **Boot screen:** a short power-on log, shown on the first visit.
- **Real content already in `profile.js`:**
  - tagline and Quick facts;
  - bio: date of birth 16.02.2009, nationality Azerbaijani, Hamza's own paragraph and his quote (italic). These are his exact words: don't rewrite them;
  - education (ADA University with PDEV 2302 and SITE 1101; ADA School 2024–2026);
  - experience: the Experience tab and the Fiesta job were **removed on purpose** (user request). Don't re-add;
  - skills: HTML & CSS 2, Python 2, Vibecoding 4; Git & GitHub 3, VS Code 3, After Effects 3; English 4, Azerbaijani 4, Russian 5;
  - interests (About → More, each opens a description when clicked): Music (music theory, guitar), Sports (swimming, volleyball, chess), Gaming, AI literacy. All four descriptions are the user's own words (typos fixed). Qualifications were removed on purpose.
- **Made up, and the user hasn't confirmed yet:**
  - "Based in: Baku, Azerbaijan";
  - the ADA School detail line;
  - After Effects 3/5.
- **Chat export:** done at `D:\SITE1101-chat-export\`. The converter script was in the session scratchpad (temporary). Never commit the export or the raw `.jsonl`, which contains the user's email.

## What's left to do

1. **Projects are filled in** (no [square brackets] left). The Home summary paragraph was removed on purpose, at the user's request; don't re-add it.
2. **Real images:**
   - a profile photo (replace `assets/images/profile.svg` and update `profile.photo`);
   - the second Hour of AI photo (team at the school sign), once the user sends it as a file.

   Make sure every image path exists. Photos are JPGs, about 1600px wide at most. The machine can't decode HEIC; for a shared Google Drive HEIC, `https://drive.google.com/thumbnail?id=<id>&sz=w1600` returns a JPEG.
3. A LinkedIn URL in `profile.links`, if the user wants one (an empty URL hides the link).
4. Confirm the made-up details listed above with the user.
5. Before submitting, check against the PDF checklist: no placeholders left, no broken images, the README is current, the chat export is updated.

## Testing on this machine (Windows), and problems to watch for

- **There's no Node and no real Python:** `python` is a Windows Store stub that silently does nothing. Don't use it to edit files.
- **To serve the site locally,** ES modules need HTTP, not `file://`. Use a tiny PowerShell HttpListener static server on port 8765. It may need re-creating if the scratchpad was cleared. Run it hidden with `powershell -NoProfile -ExecutionPolicy Bypass -File serve.ps1`, and stop it when done.
- **To take screenshots,** use headless Edge: `msedge.exe --headless=new --disable-gpu --hide-scrollbars --user-data-dir=<fresh dir> --window-size=1440,900 --virtual-time-budget=5000 --screenshot=<png> <url>`.
  - For mobile, put 390px iframes in a temporary page; headless Edge has a minimum window width.
  - `--dump-dom` to stdout stopped returning output at one point. Use `Start-Process … -Wait -NoNewWindow -RedirectStandardOutput file.html` instead.
- **Test harnesses** are temporary `_*.html` pages in the repo root that load pages in a same-origin iframe and drive them, for example clicking through the tour. Delete them before committing.
  - Remember that a completed tour step moves on by itself after 1.6s.
  - Inside a headless-Edge iframe, CSS animations freeze at their first frame (the document timeline stops), so screenshots show half-faded elements. That is a test artefact, not a bug; check computed styles instead.
  - In tests, neutralise the GitHub link (`target=_blank`).
- **Shell pitfalls:**
  - PowerShell scripts are blocked by execution policy; run them with `-ExecutionPolicy Bypass`.
  - Don't name a PowerShell function `R` (that's an alias for Invoke-History).
  - Perl and bash interpolate `${…}` and `$var` inside JS template strings. Check the result, or use the Edit tool.
  - Files changed through Bash must be Read again before using Edit.
- **Caching:** GitHub Pages serves with `max-age=600`, and the CSS and JS load through `@import`s and module imports. After a push, the user may need **Ctrl+Shift+R**. Check the live files with `curl` before assuming a deploy failed.
- **To wait for a deploy,** poll `gh api repos/humzus/humzus.github.io/pages/builds/latest --jq '.status+" "+.commit[0:7]'` until it reports `built <sha>`.
- **Code gotchas:**
  - Page scripts render content *before* `startOS()`, and achievements and the tour start listening only after the boot screen. Events emitted during render are lost; emit them after `startOS(...)` resolves, as `about.js` does for the first tab.
  - Window numbers come from registration order, which is DOM order.
  - Desktop window positions are CSS variables in the HTML (`--x/--y/--w/--h`). On Home, the windows sit below the poster headline (`--y: max(250px, calc(100% - 372px))`).
  - New colours must be tokens, so Arcade mode keeps working.
  - Keep `js/data/achievements.js`, the rules in `js/core/achievements.js` and `tour-steps.js` in sync. Every achievement should be reachable through the tour, and Root Access needs all the others.
  - Old saved progress may contain ids that no longer exist (shell, sudo, power-user). `getProgress()` ignores them, which is fine.
