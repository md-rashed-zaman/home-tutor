import { defineConfig } from 'astro/config';
import { unified } from '@astrojs/markdown-remark';
import remarkTutor from './src/lib/remark-tutor.mjs';

export default defineConfig({
  markdown: { processor: unified({ remarkPlugins: [remarkTutor] }) },
});
