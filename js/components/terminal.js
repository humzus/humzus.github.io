/**
 * terminal.js — a reusable, framework-free terminal emulator.
 *
 * createTerminal(root, options) turns an empty element into a terminal.
 * Commands are plain objects:
 *   { name, aliases, description, group, menu, hidden, run(args, term) }
 *   - group: heading the command is listed under in the menu and in `help`
 *   - menu:  text run when its menu button is clicked (default: name),
 *            or false to leave it out of the menu
 *
 * Made for people who have never used a terminal:
 *   - a clickable command menu with a hint line explaining each command
 *   - inline autocomplete (ghost text) accepted with Tab or →
 *   - "did you mean…?" for typos and for sentences like "show me skills"
 *   - command names printed in the output are clickable
 */
import { escapeHTML } from '../core/dom.js';
import { emit } from '../core/events.js';

const DEFAULT_HINT = 'Click a command below, or type one and press Enter.';

/** Number of single-letter edits between two words (for typo suggestions). */
function editDistance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i += 1) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const current = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1));
      previous = current;
    }
  }
  return row[b.length];
}

export function createTerminal(root, { commands, getPrompt, banner = [] }) {
  const registry = new Map();
  commands.forEach((cmd) => {
    registry.set(cmd.name, cmd);
    (cmd.aliases || []).forEach((alias) => registry.set(alias, cmd));
  });
  const visible = commands.filter((cmd) => !cmd.hidden);

  // Group commands for the menu and for `help`, keeping their order.
  const groups = [];
  visible.forEach((cmd) => {
    let group = groups.find((g) => g.label === cmd.group);
    if (!group) groups.push((group = { label: cmd.group || 'Other', commands: [] }));
    group.commands.push(cmd);
  });

  const history = [];
  let historyIndex = 0;

  /** HTML for a clickable command inside the output. */
  const link = (command, label = command) =>
    `<button class="terminal__link" type="button" data-command="${escapeHTML(command)}">${escapeHTML(label)}</button>`;

  const menuHTML = groups
    .map((group) => {
      const buttons = group.commands
        .filter((cmd) => cmd.menu !== false)
        .map((cmd) => {
          const text = cmd.menu || cmd.name;
          return `<button class="terminal__chip" type="button" data-command="${escapeHTML(text)}"
                    data-hint="${escapeHTML(`${text}: ${cmd.description}`)}">${escapeHTML(text)}</button>`;
        })
        .join('');
      return buttons
        ? `<div class="terminal__group"><span class="terminal__group-label">${escapeHTML(group.label)}</span><div class="terminal__group-cmds">${buttons}</div></div>`
        : '';
    })
    .join('');

  root.classList.add('terminal');
  root.innerHTML = `
    <div class="terminal__screen" data-screen>
      <div class="terminal__output" data-output role="log" aria-live="polite"></div>
      <form class="terminal__form" data-form autocomplete="off">
        <label class="terminal__prompt" for="terminal-input" data-prompt></label>
        <div class="terminal__field">
          <span class="terminal__ghost" data-ghost aria-hidden="true"></span>
          <input class="terminal__input" id="terminal-input" type="text" spellcheck="false"
                 autocapitalize="off" autocorrect="off" enterkeyhint="go" aria-describedby="terminal-hint">
        </div>
      </form>
    </div>
    <div class="terminal__menu" data-tour="terminal-menu">
      <div class="terminal__menu-head">
        <p class="terminal__hint" id="terminal-hint" data-hint-line>${DEFAULT_HINT}</p>
        <button class="terminal__menu-toggle" type="button" data-menu-toggle aria-expanded="true" aria-controls="terminal-groups">Hide menu</button>
      </div>
      <div class="terminal__groups" id="terminal-groups" data-groups>${menuHTML}</div>
    </div>
  `;

  const screen = root.querySelector('[data-screen]');
  const output = root.querySelector('[data-output]');
  const form = root.querySelector('[data-form]');
  const promptLabel = root.querySelector('[data-prompt]');
  const input = root.querySelector('.terminal__input');
  const ghost = root.querySelector('[data-ghost]');
  const hintLine = root.querySelector('[data-hint-line]');
  const menuToggle = root.querySelector('[data-menu-toggle]');
  const groupsEl = root.querySelector('[data-groups]');

  /* ---------- Output API given to commands ---------- */
  const term = {
    print(text = '', className = '') {
      const line = document.createElement('div');
      line.className = `terminal__line ${className}`.trim();
      line.textContent = text;
      output.append(line);
    },
    printHTML(html, className = '') {
      const line = document.createElement('div');
      line.className = `terminal__line ${className}`.trim();
      line.innerHTML = html;
      output.append(line);
    },
    clear() {
      output.innerHTML = '';
    },
    link,
    groups: () => groups,
    history: () => [...history],
    refreshPrompt,
  };

  function refreshPrompt() {
    promptLabel.textContent = getPrompt();
  }

  function scrollToBottom() {
    screen.scrollTop = screen.scrollHeight;
  }

  /* ---------- Helpers for beginners ---------- */
  function completionFor(value) {
    const typed = value.toLowerCase();
    if (!typed || typed.includes(' ')) return null;
    return visible.map((cmd) => cmd.name).find((name) => name.startsWith(typed) && name !== typed) ?? null;
  }

  /** Guesses which command the visitor meant. */
  function suggest(text) {
    const words = text.toLowerCase().replace(/[^a-z0-9\s_-]/g, ' ').split(/\s+/).filter(Boolean);

    // A sentence that contains a command: "show me your skills" -> skills
    for (const word of words) {
      const cmd = registry.get(word);
      if (cmd && !cmd.hidden) return cmd.name;
    }

    // A typo: "skils" -> skills
    const first = words[0] ?? '';
    let best = null;
    let bestDistance = first.length <= 4 ? 1 : 2;
    registry.forEach((cmd, key) => {
      if (cmd.hidden) return;
      const distance = editDistance(first, key);
      if (distance <= bestDistance) {
        best = cmd.name;
        bestDistance = distance;
      }
    });
    return best;
  }

  function updateAssist() {
    const value = input.value;
    const completion = completionFor(value);

    ghost.innerHTML = completion
      ? `<span class="is-typed">${escapeHTML(value)}</span>${escapeHTML(completion.slice(value.length))}`
      : '';

    const typed = value.trim().split(/\s+/)[0].toLowerCase();
    const exact = registry.get(typed);
    if (!value.trim()) {
      setHint(DEFAULT_HINT);
    } else if (exact && !exact.hidden) {
      setHint(`${exact.name}: ${exact.description}. Press Enter to run it.`);
    } else if (completion) {
      setHint(`Press Tab or → to complete "${completion}". ${registry.get(completion).description}.`);
    } else {
      setHint('No command starts like that. Press Enter and I will try to guess what you meant.');
    }
  }

  function setHint(text) {
    hintLine.textContent = text;
  }

  function acceptCompletion() {
    const completion = completionFor(input.value);
    if (!completion) return false;
    input.value = completion;
    updateAssist();
    return true;
  }

  /* ---------- Running commands ---------- */
  function run(raw) {
    const text = raw.trim();
    term.printHTML(
      `<span class="terminal__prompt">${escapeHTML(getPrompt())}</span> ${escapeHTML(text)}`,
      'terminal__line--echo',
    );

    if (text) {
      history.push(text);
      historyIndex = history.length;

      const [rawName, ...args] = text.split(/\s+/);
      const name = rawName.toLowerCase().replace(/[?!.,]+$/, '');
      const cmd = registry.get(name);
      if (cmd) {
        cmd.run(args, term);
        emit('terminal:command', { name: cmd.name, args });
      } else {
        const guess = suggest(text);
        term.print(`I don't know the command "${rawName}".`, 'is-error');
        term.printHTML(
          guess
            ? `Did you mean ${link(guess)}? Click it to run it.`
            : `Try ${link('help')} to see everything I understand, or use the menu below.`,
          'is-muted',
        );
      }
    }

    refreshPrompt();
    scrollToBottom();
  }

  /* ---------- Events ---------- */
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(input.value);
    input.value = '';
    updateAssist();
  });

  input.addEventListener('input', updateAssist);

  input.addEventListener('keydown', (event) => {
    const atEnd = input.selectionStart === input.value.length;
    if (event.key === 'Tab') {
      if (acceptCompletion() || input.value) event.preventDefault();
    } else if (event.key === 'ArrowRight' && atEnd && acceptCompletion()) {
      event.preventDefault();
    } else if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex];
      updateAssist();
    } else if (event.key === 'ArrowDown' && history.length) {
      event.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] ?? '';
      updateAssist();
    } else if (event.key === 'Escape') {
      input.value = '';
      updateAssist();
    } else if (event.key === 'l' && event.ctrlKey) {
      event.preventDefault();
      term.clear();
    }
  });

  // Any [data-command] (menu buttons, links in the output) runs its command.
  root.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-command]');
    if (trigger) {
      run(trigger.dataset.command);
      // Only move focus with a mouse, so phones don't pop up the keyboard.
      if (window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
      return;
    }
    // Clicking the screen focuses the input, unless the user is selecting text.
    if (event.target.closest('[data-screen]') && !window.getSelection().toString()) {
      input.focus({ preventScroll: true });
    }
  });

  // The hint line explains whichever menu button is hovered or focused.
  const showButtonHint = (event) => {
    const button = event.target.closest('[data-hint]');
    if (button) setHint(button.dataset.hint);
  };
  groupsEl.addEventListener('mouseover', showButtonHint);
  groupsEl.addEventListener('focusin', showButtonHint);
  groupsEl.addEventListener('mouseleave', updateAssist);
  groupsEl.addEventListener('focusout', updateAssist);

  menuToggle.addEventListener('click', () => {
    const open = groupsEl.hidden;
    groupsEl.hidden = !open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.textContent = open ? 'Hide menu' : 'Show menu';
  });

  /* ---------- Start ---------- */
  refreshPrompt();
  banner.forEach((line) => term.printHTML(line, 'is-muted'));

  return { run, term, focus: () => input.focus({ preventScroll: true }) };
}
