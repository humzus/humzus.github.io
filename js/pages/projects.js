/**
 * projects.js — entry point for projects.html.
 * Sets up the file explorer and the image viewer window.
 */
import { startOS } from '../main.js';
import { projects } from '../data/projects.js';
import { createExplorer } from '../components/explorer.js';
import { openWindow } from '../core/windows.js';
import { emit } from '../core/events.js';

function openImage(project) {
  const image = document.querySelector('[data-viewer-image]');
  image.src = project.image;
  image.alt = project.imageAlt;
  document.querySelector('[data-viewer-caption]').textContent = project.title;
  openWindow('win-viewer');
  emit('viewer:open', { id: project.id });
}

createExplorer(document.querySelector('[data-explorer]'), { projects, onOpenImage: openImage });
startOS('projects');
