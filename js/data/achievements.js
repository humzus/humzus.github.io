/**
 * achievements.js — every achievement a visitor can unlock.
 * The rules that unlock them live in js/core/achievements.js.
 * Secret achievements show as "???" until they are found.
 */
export const achievements = [
  { id: 'boot', title: 'Hello, World', description: 'Start HamzaOS.', icon: 'sparkle' },
  { id: 'tourist', title: 'Tourist', description: 'Visit all three pages.', icon: 'map' },
  { id: 'drag', title: 'Interior Designer', description: 'Drag a window.', icon: 'move' },
  { id: 'minimize', title: 'Out of Sight', description: 'Minimize a window.', icon: 'minimize' },
  { id: 'maximize', title: 'Go Big', description: 'Maximize a window.', icon: 'maximize' },
  { id: 'close', title: 'Clean Desk', description: 'Close a window.', icon: 'close' },
  { id: 'assembler', title: 'Assembler', description: 'Build the PC in Build_Me.exe and power it on.', icon: 'cpu' },
  { id: 'reader', title: 'Page Turner', description: 'Switch tabs in About_Me.txt.', icon: 'file' },
  { id: 'bookworm', title: 'Bookworm', description: 'Read every tab in About_Me.txt.', icon: 'user' },
  { id: 'reviewer', title: 'Code Reviewer', description: 'Open every project.', icon: 'folder' },
  { id: 'viewer', title: 'Shutterbug', description: 'Open the image viewer.', icon: 'image' },
  { id: 'source', title: 'Source Seeker', description: 'Find the GitHub repo.', icon: 'github' },
  { id: 'dot', title: 'Full Stop', description: 'Click the dot after my name.', icon: 'sparkle', secret: true },
  { id: 'konami', title: 'Arcade Mode', description: '↑↑↓↓←→←→BA switches the theme.', icon: 'gamepad', secret: true },
  { id: 'root', title: 'Root Access', description: 'Unlock everything else.', icon: 'trophy' },
];
