// @vitest-environment jsdom

import { sclMockA, sclMockB } from '@oscd-plugins/core-api/mocks/v1'
import { describe, expect, it } from 'vitest'
import { getBays, getIEDCommunicationInfos } from './ied'

function parseSCL(scl: string): XMLDocument {
	return new DOMParser().parseFromString(scl, 'application/xml')
}

describe('GIVEN an SCL document', () => {
	it('WHEN Communication Explorer extracts IEDs and bays THEN it returns the independently specified IED names and bay names', () => {
		const doc = parseSCL(sclMockA)

		const ieds = getIEDCommunicationInfos(doc.documentElement)
		const bays = getBays(doc.documentElement)

		expect(ieds.map((ied) => ied.iedName)).toEqual([
			'IED1',
			'IED2',
			'IED3',
			'IED4'
		])
		expect(Array.from(bays)).toEqual(['COUPLING_BAY'])
	})

	it('WHEN the document has report and detached-IED fixtures THEN extraction preserves the expected IED set', () => {
		const doc = parseSCL(sclMockB)

		expect(
			getIEDCommunicationInfos(doc.documentElement).map(
				(ied) => ied.iedName
			)
		).toEqual([
			'PubMms',
			'ClientMms',
			'SrcReport',
			'DstReport',
			'BothPub',
			'BothSub',
			'LoneIed'
		])
	})
})
