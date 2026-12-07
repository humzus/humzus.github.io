/**
 * terminal.js — a reusable, framework-free terminal emulator.
 *
 * createTerminal(root, options) turns an empty element into a terminal.
 * Commands are plain objects:
 *   { name, aliases, description, group, hidden, run(args, term) }
 *
 * Made for people who have never used a terminal:
 *   - a single row of plain-language questions under the screen; clicking
 *     one *types* the real command, so visitors learn it by watching
 *   - inline autocomplete (ghost text) accepted with Tab or →
 *   - "did you mean…?" for typos and for sentences like "show me skills"
 *   - command names printed in the output are clickable
 */
import { escapeHTML } from '../core/dom.js';
import { emit } from '../core/events.js';
import { play } from '../core/sound.js';

const TYPE_DELAY_MS = 32;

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

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function createTerminal(root, { commands, getPrompt, banner = [], suggestions = [] }) {
  const registry = new Map();
  commands.forEach((cmd) => {
    registry.set(cmd.name, cmd);
    (cmd.aliases || []).forEach((alias) => registry.set(alias, cmd));
  });
  const visible = commands.filter((cmd) => !cmd.hidden);

  // Groups for `help`, in the order commands are defined.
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

  root.classList.add('terminal');
  root.innerHTML = `
    <div class="terminal__screen" data-screen>
      <div class="terminal__output" data-output role="log" aria-live="polite"></div>
      <form class="terminal__form" data-form autocomplete="off">
        <label class="terminal__prompt" for="terminal-input" data-prompt></label>
        <div class="terminal__field">
          <span class="terminal__ghost" data-ghost aria-hidden="true"></span>
          <input class="terminal__input" id="terminal-input" type="text" spellcheck="false"
                 autocapitalize="off" autocorrect="off" enterkeyhint="go">
        </div>
      </form>
    </div>
    <div class="terminal__ask" data-tour="terminal-menu">
      <div class="terminal__ask-list">
        ${suggestions
          .map(({ label, command }) => `<button class="terminal__chip" type="button" data-command="${escapeHTML(command)}" title="Runs: ${escapeHTML(command)}">${escapeHTML(label)}</button>`)
          .join('')}
      </div>
    </div>
  `;

  const screen = root.querySelector('[data-screen]');
  const output = root.querySelector('[data-output]');
  const form = root.querySelector('[data-form]');
  const promptLabel = root.querySelector('[data-prompt]');
  const input = root.querySelector('.terminal__input');
  const ghost = root.querySelector('[data-ghost]');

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

  function updateGhost() {
    const value = input.value;
    const completion = completionFor(value);
    ghost.innerHTML = completion
      ? `<span class="is-typed">${escapeHTML(value)}</span>${escapeHTML(completion.slice(value.length))}`
      : '';
  }

  function acceptCompletion() {
    const completion = completionFor(input.value);
    if (!completion) return false;
    input.value = completion;
    updateGhost();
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
        play('error');
        const guess = suggest(text);
        term.print(`I don't know "${rawName}".`, 'is-error');
        term.printHTML(
          guess ? `Did you mean ${link(guess)}?` : `Try ${link('help')} for a list of commands.`,
          'is-muted',
        );
      }
    }

    refreshPrompt();
    scrollToBottom();
  }

  /* Types a command into the input like a person would, then runs it.
     Calls are queued, so several can be requested at once. */
  let queue = Promise.resolve();
  function typeAndRun(command) {
    queue = queue.then(async () => {
      input.value = '';
      for (const char of command) {
        input.value += char;
        updateGhost();
        play('key');
        await wait(TYPE_DELAY_MS + Math.random() * 30);
      }
      await wait(120);
      run(input.value);
      input.value = '';
      updateGhost();
    });
    return queue;
  }

  /* ---------- Events ---------- */
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(input.value);
    input.value = '';
    updateGhost();
  });

  input.addEventListener('input', updateGhost);

  input.addEventListener('keydown', (event) => {
    const atEnd = input.selectionStart === input.value.length;
    if (event.key.length === 1 || event.key === 'Backspace') play('key');

    if (event.key === 'Tab') {
      if (acceptCompletion() || input.value) event.preventDefault();
    } else if (event.key === 'ArrowRight' && atEnd && acceptCompletion()) {
      event.preventDefault();
    } else if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex];
      updateGhost();
    } else if (event.key === 'ArrowDown' && history.length) {
      event.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] ?? '';
      updateGhost();
    } else if (event.key === 'Escape') {
      input.value = '';
      updateGhost();
    } else if (event.key === 'l' && event.ctrlKey) {
      event.preventDefault();
      term.clear();
    }
  });

  // Question chips type their command; links in the output run straight away.
  root.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-command]');
    if (trigger) {
      if (trigger.classList.contains('terminal__chip')) typeAndRun(trigger.dataset.command);
      else run(trigger.dataset.command);
      // Only move focus with a mouse, so phones don't pop up the keyboard.
      if (window.matchMedia('(pointer: fine)').matches) input.focus({ preventScroll: true });
      return;
    }
    if (event.target.closest('[data-screen]') && !window.getSelection().toString()) {
      input.focus({ preventScroll: true });
    }
  });

  /* ---------- Start ---------- */
  refreshPrompt();
  banner.forEach((line) => term.printHTML(line, 'is-muted'));

  return { run, typeAndRun, term, focus: () => input.focus({ preventScroll: true }) };
}
