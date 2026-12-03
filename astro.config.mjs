// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import liveEdit from './integrations/live-edit.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://joshuajameshell.co.uk',
  integrations: [
    // Pages that are not for visitors stay out of the sitemap: the resume sheet
    // the PDF is printed from, and any design prototypes.
    sitemap({ filter: (page) => !/\/(print|prototypes)\//.test(page) }),
    // Click-to-edit for Markdown text on the dev server only (see the file).
    liveEdit(),
  ],
});
