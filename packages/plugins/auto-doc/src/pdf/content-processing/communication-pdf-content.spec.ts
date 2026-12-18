import { IEDService } from '@oscd-plugins/core'
import jsPDF from 'jspdf'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CommunicationElementParameters } from '@/ui/components/elements/communication-element'
import { PdfPageManager } from '../core'
import { robotoBold, robotoRegular } from '../fonts'
import { writeCommunicationContentToPdf } from './communication-pdf-content'

const parameters: CommunicationElementParameters = {
	selectedBays: [],
	messageTypeRows: [],
	showLegend: true,
	showBayList: false,
	showIEDList: false,
	zoom: 1,
	diagramDimensions: null
}

describe('GIVEN a communication legend in a PDF', () => {
	afterEach(() => {
		vi.restoreAllMocks()
	})

	it.each([
		{ position: 180, page: 2 },
		{ position: 175, page: 2 },
		{ position: 174, page: 1 },
		{ position: 100, page: 1 }
	])('WHEN starting at $position mm THEN the whole legend stays on page $page', ({ position, page }) => {
		const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
		doc.addFileToVFS('Roboto-Regular.ttf', robotoRegular)
		doc.addFont('Roboto-Regular.ttf', 'Roboto', 'normal')
		doc.addFileToVFS('Roboto-Bold.ttf', robotoBold)
		doc.addFont('Roboto-Bold.ttf', 'Roboto', 'bold')
		const written: { text: string | string[]; page: number }[] = []
		const originalText = doc.text.bind(doc)
		vi.spyOn(doc, 'text').mockImplementation((text, x, y, options, transform) => {
			written.push({ text, page: doc.getCurrentPageInfo().pageNumber })
			return originalText(text, x, y, options, transform)
		})
		const manager = new PdfPageManager(doc, doc.internal.pageSize.height, 10, position)
		const xml = new DOMParser().parseFromString('<SCL/>', 'text/xml')

		writeCommunicationContentToPdf(doc, manager, doc.internal.pageSize.width, new IEDService(xml.documentElement), parameters, xml)

		for (const text of ['Message Type Legend', 'MMS', 'GOOSE', 'Sampled Values', 'Unknown']) {
			expect(written).toContainEqual({ text, page })
		}
		expect(doc.getNumberOfPages()).toBe(page)
	})
})
