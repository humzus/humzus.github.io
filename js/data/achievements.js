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
  { id: 'shell', title: 'Shell Novice', description: 'Run a terminal command.', icon: 'terminal' },
  { id: 'power-user', title: 'Power User', description: 'Run 6 different commands.', icon: 'code' },
  { id: 'reviewer', title: 'Code Reviewer', description: 'Open every project.', icon: 'folder' },
  { id: 'viewer', title: 'Shutterbug', description: 'Open the image viewer.', icon: 'image' },
  { id: 'source', title: 'Source Seeker', description: 'Find the GitHub repo.', icon: 'github' },
  { id: 'sudo', title: 'Nice Try', description: 'Ask for admin powers.', icon: 'shield', secret: true },
  { id: 'konami', title: 'Arcade Mode', description: '↑↑↓↓←→←→BA switches the theme.', icon: 'gamepad', secret: true },
  { id: 'root', title: 'Root Access', description: 'Unlock everything else.', icon: 'trophy' },
];
