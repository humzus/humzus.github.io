/**
 * profile.js — ALL personal information shown on the site lives here.
 * The Home page, the About page's readable panel and the terminal
 * commands all read from this one object, so edit it once and every
 * page updates.
 *
 * Anything in [square brackets] is a placeholder to replace with your own words.
 */
export const profile = {
  name: 'Hamza Hamzayev',
  firstName: 'Hamza',
  username: 'hamza', // shown in the terminal prompt: hamza@hamzaos
  photo: 'assets/images/profile.svg', // swap for e.g. assets/images/profile.jpg
  photoAlt: 'Portrait of Hamza Hamzayev',

  tagline: '[Your major] student at [University] who likes to build things for the web.',
  summary:
    '[Two or three sentences in your own voice: what you study, what got you into tech, and what you want to build next.]',

  quickFacts: [
    { label: 'Studying', value: '[Major] @ [University]' },
    { label: 'Year', value: '[e.g. First year, Class of 2030]' },
    { label: 'Based in', value: '[City, Country]' },
    { label: 'Learning', value: '[e.g. JavaScript, Python]' },
  ],

  bio: [
    '[Paragraph 1: where you are from and how you got interested in computers or information systems.]',
    '[Paragraph 2: what you enjoy working on, inside or outside of class.]',
  ],

  education: [
    {
      school: '[University Name]',
      degree: '[Degree, Major]',
      period: '[2025 – 2029]',
      details: '[Relevant courses, e.g. SITE 1101: Principles of Information Systems]',
    },
    {
      school: '[High School Name]',
      degree: '[High school diploma]',
      period: '[2021 – 2025]',
      details: '[Anything notable: focus subjects, awards, clubs]',
    },
  ],

  // level: 1 (just started) to 5 (very comfortable)
  skills: [
    {
      group: 'Programming',
      items: [
        { name: 'HTML & CSS', level: 3 },
        { name: 'JavaScript', level: 2 },
        { name: '[Another language]', level: 2 },
      ],
    },
    {
      group: 'Tools',
      items: [
        { name: 'Git & GitHub', level: 3 },
        { name: 'VS Code', level: 3 },
        { name: '[Another tool]', level: 2 },
      ],
    },
    {
      group: 'Languages',
      items: [
        { name: '[Language 1]', level: 5 },
        { name: '[Language 2]', level: 4 },
      ],
    },
  ],

  activities: [
    {
      title: '[Role or activity]',
      org: '[Organization / club / event]',
      period: '[When]',
      details: '[One or two sentences on what you actually did.]',
    },
    {
      title: '[Role or activity]',
      org: '[Organization / club / event]',
      period: '[When]',
      details: '[One or two sentences on what you actually did.]',
    },
  ],

  qualifications: ['[Certificate, award or course completed]', '[Another qualification]'],

  interests: ['[Interest 1]', '[Interest 2]', '[Interest 3]'],

  links: [
    { label: 'GitHub', url: 'https://github.com/humzus' },
    { label: 'LinkedIn', url: '' }, // add your LinkedIn URL, or leave empty to hide it
  ],
};
