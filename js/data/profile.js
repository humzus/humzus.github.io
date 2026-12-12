/**
 * profile.js — ALL personal information shown on the site lives here.
 * The Home page and the About page both read from this one object,
 * so edit it once and every page updates.
 *
 * Anything in [square brackets] is a placeholder to replace with your own words.
 */
export const profile = {
  name: 'Hamza Hamzayev',
  firstName: 'Hamza',
  photo: 'assets/images/profile.svg', // swap for e.g. assets/images/profile.jpg
  photoAlt: 'Portrait of Hamza Hamzayev',

  tagline: 'Electrical and Electronics Engineering student at ADA University.',
  summary:
    '[Two or three sentences in your own voice: what you study, what got you into tech, and what you want to build next.]',

  quickFacts: [
    { label: 'Studying', value: 'Electrical & Electronics Engineering @ ADA University' },
    { label: 'Year', value: 'First year, Class of 2030' },
    { label: 'Based in', value: 'Baku, Azerbaijan' },
    { label: 'Learning', value: 'Python, HTML & CSS' },
  ],

  // Shown at the top of About → Bio.
  bioFacts: [
    { label: 'Date of birth', value: '16.02.2009' },
    { label: 'Nationality', value: 'Azerbaijani' },
  ],

  bio: [
    "I'm your regular teenage guy who doesn't really have that one thing he specializes in, and I'm okay with that, because I'd rather be a jack of all trades than a master of one. I'm always up for trying something new. I grew up a bit of a tech nerd, especially when it came to building desktop computers, and that's pretty much how I ended up doing a bachelor's in engineering. Naturally, I also game, a lot. Competitive, solo, you name it, I've probably given it a go. Outside of that, you'll find me playing sports, both solo and with a team, and there's also a bit of an artist in me, as I've been playing guitar for the past two years.",
  ],

  // Shown in italics under the bio.
  quote: 'A jack of all trades is a master of none, but oftentimes better than a master of one.',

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

  // About → More. Each interest opens its details when clicked.
  interests: [
    {
      id: 'music',
      name: 'Music',
      details: ["I've been learning music theory and practicing guitar for the past two years."],
    },
    {
      id: 'sports',
      name: 'Sports',
      details: [
        "I've been doing sports since childhood, especially swimming and volleyball. Recently I've started learning to play chess.",
      ],
    },
    {
      id: 'gaming',
      name: 'Gaming',
      details: [
        "I've been an avid gamer throughout my early teenage years, playing all kinds of competitive and non-competitive games.",
      ],
    },
    {
      id: 'ai',
      name: 'AI literacy',
      details: [
        "I'm a big enthusiast of learning how to use AI, not only for everyday things but also as an actual practical tool.",
      ],
    },
  ],

  links: [
    { label: 'GitHub', url: 'https://github.com/humzus' },
    { label: 'LinkedIn', url: '' }, // add your LinkedIn URL, or leave empty to hide it
  ],
};
