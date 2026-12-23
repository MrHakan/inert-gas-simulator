// Entry point: build the page, then start the application
import { mount } from './ui/markup.js';

mount();
const { boot } = await import('./app.js');
await boot();
