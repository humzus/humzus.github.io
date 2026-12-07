/**
 * about-commands.js — the commands understood by the About page terminal.
 * Every answer is built from js/data/profile.js, so the terminal and the
 * readable About_Me.txt panel always show the same information.
 *
 * `group` is the heading a command is listed under in `help`;
 * `menu` is the example `help` runs when clicked (e.g. 'cd projects').
 */
import { profile } from '../data/profile.js';
import { site } from '../data/site.js';
import { projects } from '../data/projects.js';
import { escapeHTML, visibleLinks } from '../core/dom.js';
import { getProgress } from '../core/achievements.js';
import { emit } from '../core/events.js';
import { toggleArcade } from '../core/theme.js';

const ABOUT = 'About me';
const EXPLORE = 'Explore';
const TERMINAL = 'Terminal';

const bar = (level, max = 5) => '█'.repeat(level * 2) + '░'.repeat((max - level) * 2);

/** Fake files for `ls` and `cat`: each one maps to a command. */
const FILES = {
  'about.txt': 'about',
  'education.txt': 'education',
  'skills.json': 'skills',
  'activities.log': 'activities',
  'interests.txt': 'interests',
};

const DESTINATIONS = { projects: 'projects.html', 'projects/': 'projects.html', home: 'index.html', '~': 'index.html', '..': 'index.html' };

function heading(term, text) {
  term.print(text, 'is-heading');
}

/** A muted "try this next" line with clickable commands. */
function next(term, ...names) {
  term.printHTML(`Next, try ${names.map((n) => term.link(n)).join(' or ')}.`, 'is-muted terminal__next');
}

/**
 * Builds the command list. `actions` lets the page plug in behaviour
 * that lives outside the terminal, such as closing its window.
 */
export function createAboutCommands(actions = {}) {
  const commands = [
    /* ---------- About me ---------- */
    {
      name: 'whoami',
      group: ABOUT,
      description: 'who is behind HamzaOS',
      run(_, term) {
        term.print(profile.name, 'is-accent');
        term.print(profile.tagline);
        next(term, 'about', 'skills');
      },
    },
    {
      name: 'about',
      aliases: ['bio'],
      group: ABOUT,
      description: 'a short bio',
      run(_, term) {
        profile.bio.forEach((paragraph, i) => {
          if (i) term.print('');
          term.print(paragraph);
        });
        next(term, 'education');
      },
    },
    {
      name: 'education',
      aliases: ['edu', 'school'],
      group: ABOUT,
      description: 'where I study and studied',
      run(_, term) {
        heading(term, 'Education');
        profile.education.forEach((item) => {
          term.printHTML(`<span class="is-accent">${escapeHTML(item.school)}</span> <span class="is-muted">(${escapeHTML(item.period)})</span>`);
          term.print(`  ${item.degree}`);
          term.print(`  ${item.details}`, 'is-muted');
        });
        next(term, 'skills');
      },
    },
    {
      name: 'skills',
      group: ABOUT,
      description: 'what I can do, and how well (out of 5)',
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
        next(term, 'activities', 'projects');
      },
    },
    {
      name: 'activities',
      aliases: ['experience'],
      group: ABOUT,
      description: 'clubs, roles and things I took part in',
      run(_, term) {
        heading(term, 'Activities & experience');
        profile.activities.forEach((item) => {
          term.printHTML(`<span class="is-accent">${escapeHTML(item.title)}</span> · ${escapeHTML(item.org)} <span class="is-muted">(${escapeHTML(item.period)})</span>`);
          term.print(`  ${item.details}`, 'is-muted');
        });
        next(term, 'qualifications');
      },
    },
    {
      name: 'qualifications',
      aliases: ['certs', 'awards'],
      group: ABOUT,
      description: 'certificates and awards',
      run(_, term) {
        heading(term, 'Qualifications');
        profile.qualifications.forEach((item) => term.print(`  ✓ ${item}`));
        next(term, 'interests');
      },
    },
    {
      name: 'interests',
      aliases: ['hobbies'],
      group: ABOUT,
      description: 'what I do when I am not coding',
      run(_, term) {
        term.print(profile.interests.map((item) => `#${item}`).join('  '));
        next(term, 'contact');
      },
    },
    {
      name: 'contact',
      aliases: ['socials', 'links'],
      group: ABOUT,
      description: 'where to find me online',
      run(_, term) {
        visibleLinks(profile.links).forEach((link) => {
          term.printHTML(
            `${escapeHTML(link.label.padEnd(10))}<a href="${escapeHTML(link.url)}" target="_blank" rel="noopener">${escapeHTML(link.url)}</a>`,
          );
        });
      },
    },

    /* ---------- Explore ---------- */
    {
      name: 'projects',
      group: EXPLORE,
      description: 'list my projects',
      run(_, term) {
        heading(term, 'Projects');
        projects.forEach((p, i) => {
          term.printHTML(
            `  ${i + 1}. <a href="projects.html#${escapeHTML(p.id)}">${escapeHTML(p.title)}</a> <span class="is-muted">· ${escapeHTML(p.summary)}</span>`,
          );
        });
        term.printHTML(`Click a project, or run ${term.link('cd projects')} to open the file explorer.`, 'is-muted');
      },
    },
    {
      name: 'achievements',
      aliases: ['trophies'],
      group: EXPLORE,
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
      name: 'ls',
      aliases: ['dir'],
      group: EXPLORE,
      description: 'list the files in this folder',
      run(_, term) {
        term.printHTML(
          `${Object.keys(FILES).map((file) => term.link(`cat ${file}`, file)).join('  ')}  ${term.link('cd projects', 'projects/')}`,
        );
        term.printHTML('Click a file to open it (that runs <span class="terminal__cmd">cat</span> for you).', 'is-muted');
      },
    },
    {
      name: 'cat',
      aliases: ['open'],
      group: EXPLORE,
      menu: false,
      description: 'open a file, e.g. cat about.txt',
      run(args, term) {
        const target = FILES[args[0]];
        if (target) {
          commands.find((cmd) => cmd.name === target).run([], term);
          return;
        }
        if (args[0]) term.print(`There is no file called "${args[0]}".`, 'is-error');
        term.printHTML(`Pick a file: ${Object.keys(FILES).map((file) => term.link(`cat ${file}`, file)).join('  ')}`);
      },
    },
    {
      name: 'cd',
      group: EXPLORE,
      menu: 'cd projects',
      description: 'go to another page, e.g. cd projects',
      run(args, term) {
        const target = DESTINATIONS[args[0]];
        if (target) {
          term.print(`opening ${target}…`, 'is-muted');
          setTimeout(() => window.location.assign(target), 450);
          return;
        }
        if (args[0]) term.print(`There is no folder called "${args[0]}".`, 'is-error');
        term.printHTML(`Where to? ${term.link('cd projects', 'projects')}  ${term.link('cd home', 'home')}`);
      },
    },
    {
      name: 'tour',
      aliases: ['tutorial', 'guide'],
      group: EXPLORE,
      description: 'start the guided tour of the whole site',
      run(_, term) {
        term.print('Starting the guided tour…', 'is-muted');
        emit('tour:start');
      },
    },
    {
      name: 'github',
      aliases: ['source'],
      group: EXPLORE,
      description: 'open the source code of this site',
      run(_, term) {
        term.print(`opening ${site.repoUrl} in a new tab…`, 'is-muted');
        window.open(site.repoUrl, '_blank', 'noopener');
      },
    },

    /* ---------- Terminal ---------- */
    {
      name: 'help',
      aliases: ['commands', 'menu'],
      group: TERMINAL,
      description: 'list every command',
      run(_, term) {
        term.groups().forEach((group) => {
          heading(term, group.label);
          group.commands.forEach((cmd) => {
            const padding = ' '.repeat(Math.max(1, 15 - cmd.name.length));
            term.printHTML(`  ${term.link(cmd.menu || cmd.name, cmd.name)}${padding}<span class="is-muted">${escapeHTML(cmd.description)}</span>`);
          });
        });
        term.print('');
        term.print('Click any command to run it. While typing, Tab or → completes a command and ↑ / ↓ go through history.', 'is-muted');
      },
    },
    {
      name: 'history',
      group: TERMINAL,
      description: 'show the commands you have typed',
      run(_, term) {
        const past = term.history();
        if (!past.length) term.print('Nothing yet.', 'is-muted');
        past.forEach((cmd, i) => term.printHTML(`${String(i + 1).padStart(4)}  ${term.link(cmd)}`));
      },
    },
    {
      name: 'clear',
      aliases: ['cls'],
      group: TERMINAL,
      description: 'clear the screen',
      run(_, term) {
        term.clear();
      },
    },
    {
      name: 'date',
      group: TERMINAL,
      menu: false,
      description: 'show the current date and time',
      run(_, term) {
        term.print(new Date().toString());
      },
    },
    {
      name: 'echo',
      group: TERMINAL,
      menu: false,
      description: 'repeat what you type, e.g. echo hi',
      run(args, term) {
        term.print(args.join(' '));
      },
    },
    {
      name: 'exit',
      aliases: ['quit'],
      group: TERMINAL,
      menu: false,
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
        term.printHTML(`Hey! I'm ${escapeHTML(profile.firstName)}. Try ${term.link('whoami')} or ${term.link('skills')}.`);
      },
    },
    {
      name: 'arcade',
      hidden: true,
      description: '',
      run(_, term) {
        term.print(toggleArcade() ? 'Arcade mode on. Insert coin.' : 'Arcade mode off.', 'is-accent');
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
