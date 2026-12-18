import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { docTemplatesStore } from '../stores'
import { pdfGenerator } from './pdf-generator'

const captured = vi.hoisted(() => ({ pdf: new Uint8Array() }))

vi.mock('jspdf', async (importOriginal) => {
	const actual = await importOriginal<typeof import('jspdf')>()

	return {
		...actual,
		default: class extends actual.default {
			constructor(...args: ConstructorParameters<typeof actual.default>) {
				super(...args)
				const doc = this
				function save(
					filename: string,
					options: { returnPromise: true }
				): Promise<void>
				function save(filename?: string): typeof doc
				function save(
					_filename?: string,
					options?: { returnPromise: true }
				): typeof doc | Promise<void> {
					captured.pdf = new Uint8Array(doc.output('arraybuffer'))
					return options?.returnPromise ? Promise.resolve() : doc
				}
				this.save = save
			}
		}
	}
})

// Left half filled, right half transparent, so PNG exports need an alpha mask.
function drawHalfFilledImage(mime: string) {
	const canvas = document.createElement('canvas')
	canvas.width = 512
	canvas.height = 512
	const context = canvas.getContext('2d')
	if (!context) throw new Error('2D canvas is not available')
	context.fillStyle = '#438b98'
	context.fillRect(0, 0, 256, 512)
	return canvas.toDataURL(mime)
}

describe('GIVEN a template containing an image', () => {
	let block: Element

	beforeEach(() => {
		captured.pdf = new Uint8Array()
		const doc = document.implementation.createDocument('', '', null)
		const template = doc.createElement('DocumentTemplate')
		block = doc.createElement('Block')
		block.setAttribute('type', 'image')
		template.appendChild(block)
		vi.spyOn(docTemplatesStore, 'getDocumentTemplate').mockReturnValue(
			template
		)
	})

	afterEach(() => {
		vi.restoreAllMocks()
	})

	it.each([
		{ mime: 'image/png', filter: '/FlateDecode', hasAlphaMask: true },
		{ mime: 'image/jpeg', filter: '/DCTDecode', hasAlphaMask: false }
	])('WHEN exporting a canvas-drawn $mime THEN the PDF contains a compact encoded image', async ({
		mime,
		filter,
		hasAlphaMask
	}) => {
		block.textContent = JSON.stringify({
			scale: 'small',
			base64Data: drawHalfFilledImage(mime)
		})

		await pdfGenerator.downloadAsPdf('template')

		const pdf = new TextDecoder('latin1').decode(captured.pdf)
		expect(pdf).toContain('/Subtype /Image\n/Width 512\n/Height 512')
		expect(pdf).toContain(filter)
		expect(pdf.includes('/SMask')).toBe(hasAlphaMask)
		expect(captured.pdf.byteLength).toBeLessThan(150_000)
	})
})
