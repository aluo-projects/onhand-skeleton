/**
 * ClosetCraft — wiring only.
 * No engine logic here: the shared engine does everything once it
 * receives the domain config.
 */
import { renderApp } from '../../skeleton/engine.js';
import { domain } from './domain.js';

const root = document.getElementById('app');
renderApp(root, domain);
