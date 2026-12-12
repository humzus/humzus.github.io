/**
 * build.js — the parts of the "Build the PC" game on the About page.
 * Each part goes into one slot of the case and, once installed, shows
 * one part of the profile (see js/components/profile-sections.js).
 *
 * shows: 'education' | 'skills' | 'interest:<id from profile.interests>'
 * slot:  where the slot sits in the case, in % of the case's size
 */
export const parts = [
  {
    id: 'cpu',
    name: 'CPU',
    role: 'Does the thinking',
    title: 'Education',
    shows: 'education',
    slot: { x: 30, y: 12, w: 20, h: 15 },
  },
  {
    id: 'ram',
    name: 'RAM',
    role: 'What I can keep in my head',
    title: 'Skills',
    shows: 'skills',
    slot: { x: 56, y: 9, w: 13, h: 21 },
  },
  {
    id: 'gpu',
    name: 'GPU',
    role: 'Renders the games',
    title: 'Gaming',
    shows: 'interest:gaming',
    slot: { x: 12, y: 38, w: 62, h: 9 },
  },
  {
    id: 'sound',
    name: 'Sound card',
    role: 'Turns signals into music',
    title: 'Music',
    shows: 'interest:music',
    slot: { x: 12, y: 51, w: 40, h: 7 },
  },
  {
    id: 'wifi',
    name: 'Wi-Fi card',
    role: 'Keeps me connected',
    title: 'AI literacy',
    shows: 'interest:ai',
    slot: { x: 12, y: 61, w: 40, h: 7 },
  },
  {
    id: 'psu',
    name: 'PSU',
    role: 'Where the energy comes from',
    title: 'Sports',
    shows: 'interest:sports',
    slot: { x: 8, y: 78, w: 46, h: 15 },
  },
];
