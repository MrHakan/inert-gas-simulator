// Entry point: build the page, then start the application
import { mount } from './ui/markup.js';

mount();
await import('./app.js');
