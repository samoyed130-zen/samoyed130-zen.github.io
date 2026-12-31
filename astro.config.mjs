import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://samoyed130-zen.github.io',
  trailingSlash: 'always',
  integrations: [sitemap()],
  image: {
    service: { entrypoint: './src/lib/image-service.ts' },
  },
  security: {
    csp: {
      directives: [
        "default-src 'none'",
        "img-src 'self'",
        "font-src 'self'",
        "base-uri 'none'",
        "form-action 'none'",
      ],
      scriptDirective: { resources: ["'self'"] },
      styleDirective: {
        resources: ["'self'", { kind: 'attribute', resource: "'unsafe-inline'" }],
      },
    },
  },
  build: {
    format: 'directory',
  },
});
