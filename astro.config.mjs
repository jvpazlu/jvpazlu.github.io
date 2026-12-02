// @ts-check
import { defineConfig } from 'astro/config';
import { devEditor } from './src/dev-editor/integration.ts';

// https://astro.build/config
export default defineConfig({
	site: 'https://jvpazlu.github.io',
	server: { port: 4322 },
	integrations: [devEditor()],
});
