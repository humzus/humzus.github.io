/**
 * terminal.js — a reusable, framework-free terminal emulator.
 *
 * createTerminal(root, options) turns an empty element into a terminal.
 * Commands are plain objects: { name, aliases, description, hidden, run(args, term) }.
 * The terminal only handles input, history, tab-completion and output;
 * what each command prints is defined elsewhere (see about-commands.js).
 */
import { escapeHTML } from '../core/dom.js';
import { emit } from '../core/events.js';

export function createTerminal(root, { commands, getPrompt, banner = [], suggestions = [] }) {
  const registry = new Map();
  commands.forEach((cmd) => {
    registry.set(cmd.name, cmd);
    (cmd.aliases || []).forEach((alias) => registry.set(alias, cmd));
  });

  const history = [];
  let historyIndex = 0;

  root.classList.add('terminal');
  root.innerHTML = `
    <div class="terminal__screen" data-screen>
      <div class="terminal__output" data-output role="log" aria-live="polite"></div>
      <form class="terminal__form" data-form autocomplete="off">
        <label class="terminal__prompt" for="terminal-input" data-prompt></label>
        <input class="terminal__input" id="terminal-input" type="text" spellcheck="false"
               autocapitalize="off" autocorrect="off" enterkeyhint="go">
      </form>
    </div>
    <div class="terminal__chips" aria-label="Suggested commands">
      ${suggestions.map((name) => `<button class="terminal__chip" type="button" data-command="${escapeHTML(name)}">${escapeHTML(name)}</button>`).join('')}
    </div>
  `;

  const screen = root.querySelector('[data-screen]');
  const output = root.querySelector('[data-output]');
  const form = root.querySelector('[data-form]');
  const promptLabel = root.querySelector('[data-prompt]');
  const input = root.querySelector('.terminal__input');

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
    commands: () => [...new Set(registry.values())],
    history: () => [...history],
    refreshPrompt,
  };

  function refreshPrompt() {
    promptLabel.textContent = getPrompt();
  }

  function scrollToBottom() {
    screen.scrollTop = screen.scrollHeight;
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

      const [name, ...args] = text.split(/\s+/);
      const cmd = registry.get(name.toLowerCase());
      if (cmd) {
        cmd.run(args, term);
        emit('terminal:command', { name: cmd.name, args });
      } else {
        term.print(`command not found: ${name}. Type "help" to see what I understand.`, 'is-error');
      }
    }

    refreshPrompt();
    scrollToBottom();
  }

  function complete() {
    const value = input.value.trimStart();
    if (!value || value.includes(' ')) return;
    const matches = [...registry.keys()].filter(
      (name) => name.startsWith(value.toLowerCase()) && !registry.get(name).hidden,
    );
    if (matches.length === 1) {
      input.value = `${matches[0]} `;
    } else if (matches.length > 1) {
      term.printHTML(`<span class="terminal__prompt">${escapeHTML(getPrompt())}</span> ${escapeHTML(value)}`, 'terminal__line--echo');
      term.print(matches.sort().join('    '), 'is-muted');
      scrollToBottom();
    }
  }

  /* ---------- Events ---------- */
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    run(input.value);
    input.value = '';
  });

  input.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      complete();
    } else if (event.key === 'ArrowUp' && history.length) {
      event.preventDefault();
      historyIndex = Math.max(0, historyIndex - 1);
      input.value = history[historyIndex];
    } else if (event.key === 'ArrowDown' && history.length) {
      event.preventDefault();
      historyIndex = Math.min(history.length, historyIndex + 1);
      input.value = history[historyIndex] ?? '';
    } else if (event.key === 'l' && event.ctrlKey) {
      event.preventDefault();
      term.clear();
    }
  });

  root.addEventListener('click', (event) => {
    const chip = event.target.closest('[data-command]');
    if (chip) {
      run(chip.dataset.command);
      input.focus({ preventScroll: true });
      return;
    }
    // Clicking the screen focuses the input, unless the user is selecting text.
    if (event.target.closest('[data-screen]') && !window.getSelection().toString()) {
      input.focus({ preventScroll: true });
    }
  });

  /* ---------- Start ---------- */
  refreshPrompt();
  banner.forEach((line) => term.printHTML(line, 'is-muted'));

  return { run, term, focus: () => input.focus({ preventScroll: true }) };
}
