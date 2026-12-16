import { defineConfig } from 'astro/config';

export default defineConfig({
    build: { inlineStylesheets: 'always' },
    server: {
        allowedHosts: process.env.MM_PREVIEW_HOST ? [process.env.MM_PREVIEW_HOST] : [],
    },
    output: 'static',
});
