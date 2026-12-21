import { resolve } from 'node:path'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { configDefaults, defineConfig } from 'vitest/config'

export default defineConfig({
	plugins: [svelte()],
	resolve: {
		alias: {
			'@': resolve(__dirname, 'src')
		}
	},
	test: {
		globals: true,
		environment: 'jsdom', // Or 'jsdom', depending on your needs
		include: ['**/*.spec.ts'], // Ensure this pattern matches your test files
		exclude: [...configDefaults.exclude, '**/*.browser.spec.ts'],
		server: {
			deps: {
				inline: true
			}
		}
	}
})
