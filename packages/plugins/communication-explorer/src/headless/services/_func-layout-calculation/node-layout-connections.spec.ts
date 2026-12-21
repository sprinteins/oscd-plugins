// @vitest-environment jsdom

import type { IED } from '@oscd-plugins/core'
import { MESSAGE_TYPE } from '@oscd-plugins/core'
import { describe, expect, it } from 'vitest'
import { defaultSelection } from '../../../stores/_store-view-filter'
import { generateConnectionLayout } from './node-layout-connections'

function communicationInfo(
	iedName: string,
	published: IED.PublishedMessage[] = [],
	received: IED.ReceivedMessage[] = []
): IED.CommunicationInfo {
	return {
		iedName,
		published,
		received,
		iedDetails: { logicalNodes: [], dataObjects: [], dataAttributes: [] },
		bays: new Set(['Bay A'])
	}
}

describe('GIVEN two IED communication records', () => {
	it('WHEN GOOSE is published and subscribed THEN layout creates one GOOSE connection between them', () => {
		const ieds = [
			communicationInfo('Publisher', [
				{
					id: 'published-1',
					name: 'GOOSE_CB',
					targetIEDName: 'Subscriber',
					serviceType: 'GOOSE',
					serviceDatSet: 'dsPub',
					serviceCbName: 'GOOSE_CB'
				}
			]),
			communicationInfo(
				'Subscriber',
				[],
				[
					{
						iedName: 'Publisher',
						serviceType: 'GOOSE',
						srcCBName: 'GOOSE_CB',
						datSet: null,
						data: []
					}
				]
			)
		]

		const edges = generateConnectionLayout(ieds, {
			...defaultSelection,
			selectedMessageTypes: Object.values(MESSAGE_TYPE)
		})

		expect(edges).toHaveLength(2)
		expect(edges.map((edge) => edge.messageType)).toEqual([
			MESSAGE_TYPE.GOOSE,
			MESSAGE_TYPE.GOOSE
		])
		expect(edges.map((edge) => edge.relevantIEDNames)).toEqual([
			['Subscriber', 'Publisher'],
			['Publisher', 'Subscriber']
		])
	})
})
