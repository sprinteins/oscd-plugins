import { toPng } from 'html-to-image'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderPngFromHtml } from './render-png-from-html'

vi.mock('html-to-image', () => ({
	toPng: vi.fn()
}))

describe('GIVEN an offscreen diagram', () => {
	let element: HTMLElement

	beforeEach(() => {
		element = document.createElement('div')
		vi.mocked(toPng).mockResolvedValue('data:image/png;base64,diagram')
	})

	afterEach(() => {
		vi.resetAllMocks()
		vi.restoreAllMocks()
	})

	it('WHEN no background is supplied THEN no unresolved CSS variable is passed to the renderer', async () => {
		expect(await renderPngFromHtml({ element })).toBe('diagram')
		expect(toPng).toHaveBeenCalledWith(
			element,
			expect.objectContaining({ backgroundColor: undefined })
		)
	})

	it('WHEN a resolved background is supplied THEN the renderer receives that color', async () => {
		await renderPngFromHtml({
			element,
			backgroundColor: 'rgb(243, 236, 218)'
		})
		expect(toPng).toHaveBeenCalledWith(
			element,
			expect.objectContaining({ backgroundColor: 'rgb(243, 236, 218)' })
		)
	})
})
