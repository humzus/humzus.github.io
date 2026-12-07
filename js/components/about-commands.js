/**
 * about-commands.js — the commands understood by the About page terminal.
 * Every answer is built from js/data/profile.js, so the terminal and the
 * readable About_Me.txt panel always show the same information.
 */
import { profile } from '../data/profile.js';
import { site } from '../data/site.js';
import { projects } from '../data/projects.js';
import { escapeHTML, visibleLinks } from '../core/dom.js';
import { getProgress } from '../core/achievements.js';

const bar = (level, max = 5) => '█'.repeat(level * 2) + '░'.repeat((max - level) * 2);

/** Fake files for `ls` and `cat`: each one maps to a command. */
const FILES = {
  'about.txt': 'about',
  'education.txt': 'education',
  'skills.json': 'skills',
  'activities.log': 'activities',
  'interests.txt': 'interests',
};

function heading(term, text) {
  term.print(text, 'is-heading');
}

/**
 * Builds the command list. `actions` lets the page plug in behaviour
 * that lives outside the terminal, such as closing its window.
 */
export function createAboutCommands(actions = {}) {
  const commands = [
    {
      name: 'help',
      description: 'list available commands',
      run(_, term) {
        heading(term, 'Available commands');
        term.commands()
          .filter((cmd) => !cmd.hidden)
          .forEach((cmd) => {
            term.printHTML(
              `<span class="terminal__cmd">${cmd.name.padEnd(14)}</span><span class="is-muted">${escapeHTML(cmd.description)}</span>`,
            );
          });
        term.print('Tip: use Tab to autocomplete and ↑ / ↓ for history.', 'is-muted');
      },
    },
    {
      name: 'whoami',
      description: 'who is behind HamzaOS',
      run(_, term) {
        term.print(profile.name, 'is-accent');
        term.print(profile.tagline);
      },
    },
    {
      name: 'about',
      aliases: ['bio'],
      description: 'a short bio',
      run(_, term) {
        profile.bio.forEach((paragraph, i) => {
          if (i) term.print('');
          term.print(paragraph);
        });
      },
    },
    {
      name: 'education',
      aliases: ['edu'],
      description: 'where I study and studied',
      run(_, term) {
        heading(term, 'Education');
        profile.education.forEach((item) => {
          term.printHTML(`<span class="is-accent">${escapeHTML(item.school)}</span> <span class="is-muted">(${escapeHTML(item.period)})</span>`);
          term.print(`  ${item.degree}`);
          term.print(`  ${item.details}`, 'is-muted');
        });
      },
    },
    {
      name: 'skills',
      description: 'what I can do (and how well)',
      run(_, term) {
        const width = Math.max(...profile.skills.flatMap((g) => g.items.map((s) => s.name.length))) + 2;
        profile.skills.forEach((group) => {
          heading(term, group.group);
          group.items.forEach((skill) => {
            term.printHTML(
              `  ${escapeHTML(skill.name.padEnd(width))}<span class="terminal__bar">${bar(skill.level)}</span> <span class="is-muted">${skill.level}/5</span>`,
            );
          });
        });
      },
    },
    {
      name: 'activities',
      aliases: ['experience'],
      description: 'things I have been part of',
      run(_, term) {
        heading(term, 'Activities & experience');
        profile.activities.forEach((item) => {
          term.printHTML(`<span class="is-accent">${escapeHTML(item.title)}</span> · ${escapeHTML(item.org)} <span class="is-muted">(${escapeHTML(item.period)})</span>`);
          term.print(`  ${item.details}`, 'is-muted');
        });
      },
    },
    {
      name: 'qualifications',
      aliases: ['certs', 'awards'],
      description: 'certificates and awards',
      run(_, term) {
        heading(term, 'Qualifications');
        profile.qualifications.forEach((item) => term.print(`  ✓ ${item}`));
      },
    },
    {
      name: 'interests',
      aliases: ['hobbies'],
      description: 'what I do when I am not coding',
      run(_, term) {
        term.print(profile.interests.map((item) => `#${item}`).join('  '));
      },
    },
    {
      name: 'projects',
      description: 'list my projects',
      run(_, term) {
        heading(term, 'Projects');
        projects.forEach((p, i) => {
          term.printHTML(
            `  ${i + 1}. <a href="projects.html#${escapeHTML(p.id)}">${escapeHTML(p.title)}</a> <span class="is-muted">· ${escapeHTML(p.summary)}</span>`,
          );
        });
        term.print('Type "cd projects" to open the file explorer.', 'is-muted');
      },
    },
    {
      name: 'contact',
      aliases: ['socials', 'links'],
      description: 'where to find me online',
      run(_, term) {
        visibleLinks(profile.links).forEach((link) => {
          term.printHTML(
            `${escapeHTML(link.label.padEnd(10))}<a href="${escapeHTML(link.url)}" target="_blank" rel="noopener">${escapeHTML(link.url)}</a>`,
          );
        });
      },
    },
    {
      name: 'ls',
      description: 'list files in this folder',
      run(_, term) {
        term.printHTML(
          `${Object.keys(FILES).map((f) => `<span>${f}</span>`).join('  ')}  <span class="is-accent">projects/</span>`,
        );
      },
    },
    {
      name: 'cat',
      description: 'print a file, e.g. cat about.txt',
      run(args, term) {
        const target = FILES[args[0]];
        if (!target) {
          term.print(args[0] ? `cat: ${args[0]}: no such file` : 'usage: cat <file>   (try "ls")', 'is-error');
          return;
        }
        commands.find((cmd) => cmd.name === target).run([], term);
      },
    },
    {
      name: 'cd',
      description: 'go somewhere, e.g. cd projects',
      run(args, term) {
        const destinations = { projects: 'projects.html', 'projects/': 'projects.html', '~': 'index.html', home: 'index.html', '..': 'index.html' };
        const target = destinations[args[0]];
        if (!args[0]) {
          term.print('usage: cd <projects | home>', 'is-muted');
        } else if (target) {
          term.print(`opening ${target}…`, 'is-muted');
          setTimeout(() => window.location.assign(target), 450);
        } else {
          term.print(`cd: ${args[0]}: no such directory`, 'is-error');
        }
      },
    },
    {
      name: 'github',
      description: 'open the source code of this site',
      run(_, term) {
        term.print(`opening ${site.repoUrl} in a new tab…`, 'is-muted');
        window.open(site.repoUrl, '_blank', 'noopener');
      },
    },
    {
      name: 'achievements',
      aliases: ['trophies'],
      description: 'see what you have unlocked',
      run(_, term) {
        const { unlocked, total, list } = getProgress();
        heading(term, `Achievements ${unlocked}/${total}`);
        list.forEach((a) => {
          const hidden = a.secret && !a.unlocked;
          term.printHTML(
            `  ${a.unlocked ? '<span class="is-accent">✓</span>' : '<span class="is-muted">·</span>'} ${escapeHTML(hidden ? '???' : a.title)}`
              + ` <span class="is-muted">${escapeHTML(hidden ? 'secret' : a.description)}</span>`,
          );
        });
      },
    },
    {
      name: 'date',
      description: 'show the current date and time',
      run(_, term) {
        term.print(new Date().toString());
      },
    },
    {
      name: 'echo',
      description: 'repeat what you type',
      run(args, term) {
        term.print(args.join(' '));
      },
    },
    {
      name: 'history',
      description: 'commands you have typed',
      run(_, term) {
        term.history().forEach((cmd, i) => term.print(`${String(i + 1).padStart(4)}  ${cmd}`));
      },
    },
    {
      name: 'clear',
      aliases: ['cls'],
      description: 'clear the screen',
      run(_, term) {
        term.clear();
      },
    },
    {
      name: 'exit',
      description: 'close the terminal window',
      run(_, term) {
        term.print('bye 👋', 'is-muted');
        setTimeout(() => actions.exit?.(), 300);
      },
    },

    /* ---------- Hidden easter eggs ---------- */
    {
      name: 'sudo',
      hidden: true,
      description: '',
      run(_, term) {
        term.print(`${profile.username} is not in the sudoers file. This incident will be reported.`, 'is-error');
      },
    },
    {
      name: 'hello',
      aliases: ['hi', 'hey'],
      hidden: true,
      description: '',
      run(_, term) {
        term.print(`Hey! I'm ${profile.firstName}. Try "whoami" or "skills".`);
      },
    },
    {
      name: 'rm',
      hidden: true,
      description: '',
      run(_, term) {
        term.print('rm: permission denied. HamzaOS is staying right here.', 'is-error');
      },
    },
  ];

  return commands;
}
