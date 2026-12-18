import { resolve } from 'node:path'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vitest/config'

export default defineConfig({
	plugins: [svelte()],
	// PDF export tests don't need styles; skipping Tailwind keeps collection fast.
	css: { postcss: {} },
	resolve: {
		alias: {
			'@': resolve(__dirname, 'src')
		}
	},
	test: {
		include: ['src/**/*.browser.spec.ts'],
		browser: {
			enabled: true,
			provider: 'playwright',
			headless: true,
			instances: [{ browser: 'chromium' }]
		}
	}
})
