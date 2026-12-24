import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://2027tiziceping.homes',
  trailingSlash: 'always',
  output: 'static',
  build: {
    format: 'directory'
  },
  compressHTML: true
});
