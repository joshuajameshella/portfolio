// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://joshuajameshell.co.uk',
  // Pages that are not for visitors stay out of the sitemap: the resume sheet
  // the PDF is printed from, and any design prototypes.
  integrations: [sitemap({ filter: (page) => !/\/(print|prototypes)\//.test(page) })],
});
