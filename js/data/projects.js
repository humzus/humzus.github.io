/**
 * projects.js — the projects shown in the file explorer (and by the
 * terminal's `projects` command). Add a project by adding an object.
 *
 * Anything in [square brackets] is a placeholder to replace with your own words.
 * Images go in assets/images/projects/. Links with an empty url are hidden.
 */
export const projects = [
  {
    id: 'project-1',
    folder: 'Project 1',
    title: 'Project 1: [Project title]',
    course: 'SITE 1101',
    date: '[Month 2026]',
    summary: '[One sentence: what Project 1 is.]',
    description: [
      '[What was the assignment or problem?]',
      '[What did you build, and how did you go about it?]',
      '[What did you learn, or what was the hardest part?]',
    ],
    tools: ['[Tool or language]', '[Another tool]'],
    image: 'assets/images/projects/project-1.svg',
    imageAlt: 'Screenshot of Project 1',
    links: [{ label: 'View project', url: '' }],
  },
  {
    id: 'hour-of-code',
    folder: 'Hour of Code',
    title: 'Project 2: Hour of Code',
    course: 'SITE 1101',
    date: '[Month 2026]',
    summary: '[One sentence: which Hour of Code activity you did.]',
    description: [
      '[Which activity did you pick, and why?]',
      '[What did you make by the end of it?]',
      '[What programming idea clicked for you (loops, events, conditions…)?]',
    ],
    tools: ['[e.g. Code.org]', '[e.g. Block-based coding]'],
    image: 'assets/images/projects/hour-of-code.svg',
    imageAlt: 'Screenshot of the Hour of Code project',
    links: [{ label: 'Certificate', url: '' }],
  },
  {
    id: 'robotics',
    folder: 'Robotics',
    title: 'Project 3: Robotics',
    course: 'SITE 1101',
    date: '[Month 2026]',
    summary: '[One sentence: what your robot does.]',
    description: [
      '[What was the robotics task?]',
      '[How did you build and program the robot? Who did you work with?]',
      '[What went wrong along the way and how did you fix it?]',
    ],
    tools: ['[e.g. Arduino / LEGO / mBot]', '[Programming language]'],
    image: 'assets/images/projects/robotics.svg',
    imageAlt: 'Photo of the robotics project',
    links: [{ label: 'Demo video', url: '' }],
  },
];
