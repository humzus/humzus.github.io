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

  tagline: 'Electrical and Electronics Engineering student at ADA University who likes to build things for the web.',
  summary:
    '[Two or three sentences in your own voice: what you study, what got you into tech, and what you want to build next.]',

  quickFacts: [
    { label: 'Studying', value: 'Electrical & Electronics Engineering @ ADA University' },
    { label: 'Year', value: 'First year, Class of 2030' },
    { label: 'Based in', value: 'Baku, Azerbaijan' },
    { label: 'Learning', value: 'Python, HTML & CSS' },
  ],

  bio: [
    '[Paragraph 1: where you are from and how you got interested in computers or information systems.]',
    '[Paragraph 2: what you enjoy working on, inside or outside of class.]',
  ],

  education: [
    {
      school: 'ADA University',
      degree: 'B.Sc. Electrical and Electronics Engineering',
      period: '2026 – 2030',
      details: 'Courses so far include PDEV 2302: Data & Computing Skills and SITE 1101: Principles of Information Systems.',
    },
    {
      school: 'ADA School',
      degree: 'High school diploma',
      period: '2024 – 2026',
      details: 'Focused on mathematics and physics.',
    },
  ],

  // level: 1 (just started) to 5 (very comfortable)
  skills: [
    {
      group: 'Programming',
      items: [
        { name: 'HTML & CSS', level: 2 },
        { name: 'Python', level: 2 },
        { name: 'Vibecoding', level: 4 },
      ],
    },
    {
      group: 'Tools',
      items: [
        { name: 'Git & GitHub', level: 3 },
        { name: 'VS Code', level: 3 },
        { name: 'After Effects', level: 3 },
      ],
    },
    {
      group: 'Languages',
      items: [
        { name: 'English', level: 4 },
        { name: 'Azerbaijani', level: 4 },
        { name: 'Russian', level: 5 },
      ],
    },
  ],

  activities: [
    {
      title: 'Entrance Specialist',
      org: 'Fiesta Event Management Organization',
      period: '2025 – Now',
      details: 'Run guest entry at events: checking guests in, keeping the queue moving and pointing people in the right direction.',
    },
  ],

  interests: ['Music', 'Volleyball'],

  links: [
    { label: 'GitHub', url: 'https://github.com/humzus' },
    { label: 'LinkedIn', url: '' }, // add your LinkedIn URL, or leave empty to hide it
  ],
};
