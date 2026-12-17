import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkTutor from './src/lib/remark-tutor.mjs';

import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  markdown: { processor: unified({ remarkPlugins: [remarkTutor] }) },
  integrations: [react()],

  vite: {
    plugins: [tailwindcss()],
  },
});