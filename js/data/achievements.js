/**
 * achievements.js — every achievement a visitor can unlock.
 * The rules that unlock them live in js/core/achievements.js.
 * Secret achievements show as "???" until they are found.
 */
export const achievements = [
  { id: 'boot', title: 'Hello, World', description: 'Boot HamzaOS for the first time.', icon: 'sparkle' },
  { id: 'tourist', title: 'Tourist', description: 'Visit the Home, About and Projects pages.', icon: 'map' },
  { id: 'drag', title: 'Interior Designer', description: 'Drag a window somewhere new (wide screens).', icon: 'move' },
  { id: 'minimize', title: 'Out of Sight', description: 'Minimize a window to the taskbar.', icon: 'minimize' },
  { id: 'maximize', title: 'Go Big', description: 'Maximize a window (wide screens).', icon: 'maximize' },
  { id: 'close', title: 'Clean Desk', description: 'Close a window.', icon: 'close' },
  { id: 'shell', title: 'Shell Novice', description: 'Run your first command in the terminal.', icon: 'terminal' },
  { id: 'power-user', title: 'Power User', description: 'Run 6 different terminal commands.', icon: 'code' },
  { id: 'reviewer', title: 'Code Reviewer', description: 'Open every project in the file explorer.', icon: 'folder' },
  { id: 'viewer', title: 'Shutterbug', description: 'Open a screenshot in the image viewer.', icon: 'image' },
  { id: 'source', title: 'Source Seeker', description: 'Find the GitHub repository behind HamzaOS.', icon: 'github' },
  { id: 'sudo', title: 'Nice Try', description: 'Ask the terminal for powers you do not have.', icon: 'shield', secret: true },
  { id: 'konami', title: 'Old School', description: 'Enter the classic cheat code: ↑ ↑ ↓ ↓ ← → ← → B A.', icon: 'robot', secret: true },
  { id: 'root', title: 'Root Access', description: 'Unlock every other achievement.', icon: 'trophy' },
];
