import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { docTemplatesStore } from '../stores'
import * as pdfCore from './core'
import { pdfGenerator } from './pdf-generator'

declare const page: import('playwright').Page

const captured = vi.hoisted(() => ({ pdf: new Uint8Array() }))

vi.mock('uuid', () => ({ v4: () => '8f197878-d499-477c-af77-84b594d320f9' }))

vi.mock('jspdf', async (importOriginal) => {
	const actual = await importOriginal<typeof import('jspdf')>()

	return {
		...actual,
		default: class extends actual.default {
			constructor(...args: ConstructorParameters<typeof actual.default>) {
				super(...args)
				const doc = this
				function save(filename: string, options: { returnPromise: true }): Promise<void>
				function save(filename?: string): typeof doc
				function save(filename?: string, options?: { returnPromise: true }): typeof doc | Promise<void> {
					captured.pdf = new Uint8Array(doc.output('arraybuffer'))
					return options?.returnPromise ? Promise.resolve() : doc
				}
				this.save = save
			}
		}
	}
})

describe('GIVEN a template containing an image', () => {
	let block: Element

	beforeEach(() => {
		captured.pdf = new Uint8Array()
		const doc = document.implementation.createDocument('', '', null)
		const template = doc.createElement('DocumentTemplate')
		block = doc.createElement('Block')
		block.setAttribute('type', 'image')
		template.appendChild(block)
		vi.spyOn(docTemplatesStore, 'getDocumentTemplate').mockReturnValue(template)

		const image = document.createElement('img')
		image.width = 512
		image.height = 512
		vi.spyOn(pdfCore, 'loadImage').mockResolvedValue(image)
	})

	afterEach(() => {
		vi.restoreAllMocks()
	})

	it.each([
		{ mime: 'image/png', filter: '/FlateDecode' },
		{ mime: 'image/jpeg', filter: '/DCTDecode' }
	])('WHEN exporting $mime THEN the PDF contains a compact encoded image', async ({ mime, filter }) => {
		const image = await page.evaluate((type) => {
			const canvas = document.createElement('canvas')
			canvas.width = 512
			canvas.height = 512
			const context = canvas.getContext('2d')
			if (!context) throw new Error('Canvas context unavailable')
			context.fillStyle = '#438b98'
			context.fillRect(0, 0, 256, 512)
			return canvas.toDataURL(type)
		}, mime)
		block.textContent = JSON.stringify({ scale: 'small', base64Data: image })

		await pdfGenerator.downloadAsPdf('template')

		const pdf = new TextDecoder('latin1').decode(captured.pdf)
		expect(pdf.includes('/Subtype /Image\n/Width 512\n/Height 512')).toBe(true)
		expect(pdf.includes(filter)).toBe(true)
		if (mime === 'image/png') expect(pdf.includes('/SMask')).toBe(true)
		expect(captured.pdf.byteLength).toBeLessThan(150_000)
	})
})
