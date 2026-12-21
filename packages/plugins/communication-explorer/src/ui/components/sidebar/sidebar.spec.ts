// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import { cleanup, render, screen } from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import { get } from 'svelte/store'
import { afterEach, describe, expect, it } from 'vitest'
import {
	defaultPreferences,
	preferences$
} from '../../../stores/_store-preferences'
import {
	defaultSelection,
	filterState
} from '../../../stores/_store-view-filter'
import type { IEDElkNode, RootNode } from '../diagram'
import Sidebar from './sidebar.svelte'

afterEach(() => {
	cleanup()
	filterState.set(structuredClone(defaultSelection))
	preferences$.set(structuredClone(defaultPreferences))
})

function createNode(label: string, bays: string[]): IEDElkNode {
	return {
		id: label,
		label,
		children: [],
		edges: [],
		details: {
			logicalNodes: [],
			dataObjects: [],
			dataAttributes: []
		},
		bays: new Set(bays),
		bayLabelHeight: 15,
		bayLabelGap: 2,
		iedHeight: 40
	}
}

describe('GIVEN the Communication Explorer sidebar', () => {
	it('WHEN a bay option is selected with the keyboard THEN the bay IEDs are selected', async () => {
		const user = userEvent.setup()
		const node = createNode('IED_1', ['Bay A'])
		const rootNode: RootNode = {
			id: 'root',
			children: [node]
		}
		render(Sidebar, { rootNode, bays: ['Bay A'] })

		const search = screen.getByRole('combobox', {
			name: 'Filter IED or bay'
		})
		await user.click(search)
		await user.type(search, 'Bay')
		await user.keyboard('{ArrowDown}{Enter}')

		expect(get(filterState).selectedIEDs).toEqual([node])
		expect(screen.queryByRole('listbox')).toBeNull()
	})

	it('WHEN ArrowUp is pressed before any option is active THEN the last option is selected', async () => {
		const user = userEvent.setup()
		const node = createNode('IED_1', ['Bay A'])
		const rootNode: RootNode = {
			id: 'root',
			children: [node]
		}
		render(Sidebar, { rootNode, bays: ['Bay A'] })

		const search = screen.getByRole('combobox', {
			name: 'Filter IED or bay'
		})
		await user.click(search)
		await user.keyboard('{ArrowUp}{Enter}')

		expect(get(filterState).selectedIEDs).toEqual([node])
		expect((search as HTMLInputElement).value).toBe('Bay A')
	})

	it('WHEN an IED option is clicked THEN the IED is selected and its details are shown', async () => {
		const user = userEvent.setup()
		const node = createNode('IED_1', ['Bay A'])
		const rootNode: RootNode = {
			id: 'root',
			children: [node]
		}
		render(Sidebar, { rootNode, bays: ['Bay A'] })

		const search = screen.getByRole('combobox', {
			name: 'Filter IED or bay'
		})
		await user.click(search)
		await user.type(search, 'IED')
		await user.click(screen.getByRole('option', { name: 'IED_1 IED' }))

		expect(get(filterState).selectedIEDs).toEqual([node])
		expect(screen.getByText('IED_1')).toBeTruthy()
	})

	it('WHEN Clear all is activated THEN IED search and selection state are cleared', async () => {
		const user = userEvent.setup()
		const node = createNode('IED_1', [])
		const rootNode: RootNode = {
			id: 'root',
			children: [node]
		}
		filterState.update((state) => ({
			...state,
			selectedIEDs: [node],
			nameFilter: 'IED'
		}))
		render(Sidebar, { rootNode, bays: [] })

		await user.click(screen.getByRole('button', { name: 'Clear all' }))

		expect(get(filterState).selectedIEDs).toEqual([])
		expect(
			(
				screen.getByRole('combobox', {
					name: 'Filter IED or bay'
				}) as HTMLInputElement
			).value
		).toBe('')
	})

	it('WHEN display option checkboxes are clicked THEN focus and bay grouping preferences change', async () => {
		const user = userEvent.setup()
		const rootNode: RootNode = {
			id: 'root',
			children: [createNode('IED_1', ['Bay A'])]
		}
		render(Sidebar, { rootNode, bays: ['Bay A'] })

		await user.click(screen.getByLabelText('Focus on selected IEDs'))
		await user.click(screen.getByLabelText('Group IEDs by bay'))

		expect(get(preferences$)).toMatchObject({
			isFocusModeOn: true,
			groupByBay: false
		})
	})
})
