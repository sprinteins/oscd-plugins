// @vitest-environment jsdom

import { describe, expect, it } from 'vitest'
import {
	filterPublishedConnections,
	filterReceivedConnections
} from './filters/connection-filters'

describe('GIVEN a report-vs-MMS SCL fixture', () => {
	it('WHEN PubMms publishes MMS to ClientMms THEN only that published connection remains', () => {
		const published = filterPublishedConnections(
			'PubMms',
			[
				{ targetIEDName: 'ClientMms', serviceType: 'MMS' },
				{ targetIEDName: 'DstReport', serviceType: 'Report' }
			],
			[
				{
					sourceIEDs: ['PubMms'],
					targetIEDs: ['ClientMms'],
					sourceMatchAll: false,
					targetMatchAll: false,
					messageType: 'MMS'
				}
			]
		)
		const received = filterReceivedConnections('ClientMms', [], [])

		expect(published).toEqual([
			{ targetIEDName: 'ClientMms', serviceType: 'MMS' }
		])
		expect(received).toEqual([])
	})
})
