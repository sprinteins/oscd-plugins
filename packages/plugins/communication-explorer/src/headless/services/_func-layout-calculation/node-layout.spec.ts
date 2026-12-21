// @vitest-environment jsdom

import type { IED } from '@oscd-plugins/core'
import type { ElkNode } from 'elkjs'
import { get } from 'svelte/store'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { defaultPreferences } from '../../../stores/_store-preferences'
import {
	defaultSelection,
	filterState
} from '../../../stores/_store-view-filter'
import type { Config } from './config'
import { calculateLayout } from './node-layout'
import { generateIEDLayout } from './node-layout-ieds'

vi.mock('elkjs/lib/elk.bundled', () => ({
	default: class {
		async layout(graph: ElkNode): Promise<ElkNode> {
			return graph
		}
	}
}))

const config: Config = {
	iedWidth: 150,
	iedHeight: 40,
	bayLabelHeight: 15,
	bayLabelGap: 2
}

const ieds: IED.CommunicationInfo[] = [
	{
		iedName: 'A',
		iedDetails: { logicalNodes: [], dataObjects: [], dataAttributes: [] },
		bays: new Set(['Bay A']),
		published: [],
		received: []
	},
	{
		iedName: 'B',
		iedDetails: { logicalNodes: [], dataObjects: [], dataAttributes: [] },
		bays: new Set(),
		published: [],
		received: []
	}
]

beforeEach(() => {
	filterState.set(structuredClone(defaultSelection))
})

afterEach(() => {
	filterState.set(structuredClone(defaultSelection))
	vi.restoreAllMocks()
})

it('GIVEN a selected IED WHEN focus mode is enabled THEN unrelated IEDs are excluded from the layout', async () => {
	const selected = generateIEDLayout(ieds, [], config)[0]
	filterState.update((filter) => ({ ...filter, selectedIEDs: [selected] }))

	const result = await calculateLayout(ieds, config, get(filterState), {
		...defaultPreferences,
		groupByBay: false,
		isFocusModeOn: true
	})

	expect(result.children.map((node) => node.label)).toEqual(['A'])
})

it('GIVEN IEDs in a bay WHEN grouping is enabled THEN the layout includes a bay container', async () => {
	const grouped = await calculateLayout(ieds, config, get(filterState), {
		...defaultPreferences,
		groupByBay: true
	})
	const ungrouped = await calculateLayout(ieds, config, get(filterState), {
		...defaultPreferences,
		groupByBay: false
	})

	expect(
		grouped.children
			.filter((node) => node.isBayNode)
			.map((node) => node.label)
	).toEqual(['Bay A'])
	expect(ungrouped.children.some((node) => node.isBayNode)).toBe(false)
})
