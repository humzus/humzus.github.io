/**
 * projects.js — entry point for projects.html.
 * Sets up the file explorer and the image viewer window.
 */
import { startOS } from '../main.js';
import { projects } from '../data/projects.js';
import { createExplorer } from '../components/explorer.js';
import { openWindow } from '../core/windows.js';
import { emit } from '../core/events.js';

function openImage(project, index = 0) {
  const { src, alt } = project.images[index];
  const image = document.querySelector('[data-viewer-image]');
  image.src = src;
  image.alt = alt;
  const count = project.images.length > 1 ? `, photo ${index + 1} of ${project.images.length}` : '';
  document.querySelector('[data-viewer-caption]').textContent = `${project.title}${count}`;
  openWindow('win-viewer');
  emit('viewer:open', { id: project.id });
}

createExplorer(document.querySelector('[data-explorer]'), { projects, onOpenImage: openImage });
startOS('projects');
