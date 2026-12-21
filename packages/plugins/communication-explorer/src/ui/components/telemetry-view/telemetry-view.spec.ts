// @vitest-environment jsdom

import { sclMockA, sclMockB } from '@oscd-plugins/core-api/mocks/v1'
import { cleanup, render, screen } from '@testing-library/svelte'
import { get } from 'svelte/store'
import { afterEach, expect, it, vi } from 'vitest'
import {
	defaultSelection,
	filterState
} from '../../../stores/_store-view-filter'
import TelemetryView from './telemetry-view.svelte'

const { createMockLayout } = vi.hoisted(() => ({
	createMockLayout: (
		ieds: Array<{ iedName: string; bays?: Set<string> }>
	) => ({
		id: 'root',
		width: 600,
		height: 400,
		children: ieds.map((ied, index) => ({
			id: `ied-${index}`,
			label: ied.iedName,
			width: 150,
			height: 40,
			children: [],
			edges: [],
			details: {
				logicalNodes: [],
				dataObjects: [],
				dataAttributes: []
			},
			bays: ied.bays ?? new Set(),
			bayLabelHeight: 15,
			bayLabelGap: 2,
			iedHeight: 40
		})),
		edges: []
	})
}))

vi.mock('../../../headless/services/_func-layout-calculation', () => ({
	calculateLayout: vi.fn(
		async (ieds: Array<{ iedName: string; bays?: Set<string> }>) =>
			createMockLayout(ieds)
	)
}))

afterEach(() => {
	cleanup()
	filterState.set(structuredClone(defaultSelection))
	vi.restoreAllMocks()
})

function parseSCL(scl: string): XMLDocument {
	return new DOMParser().parseFromString(scl, 'application/xml')
}

it('GIVEN the TelemetryView WHEN rendered THEN its legacy-compatible layout tokens are available', async () => {
	const root = document.implementation.createDocument(
		'',
		'SCL',
		null
	).documentElement
	const { container } = render(TelemetryView, {
		root,
		onDiagramSizeCalculated: vi.fn()
	})

	await vi.waitFor(() => {
		expect(container.querySelector('.root')).toBeTruthy()
		expect(container.querySelector('.sidebar')).toBeTruthy()
		expect(container.querySelector('.sidebar-content')).toBeTruthy()
	})

	const view = container.querySelector('.root')
	if (!(view instanceof HTMLElement)) {
		throw new Error('Expected TelemetryView root element')
	}
	const styles = getComputedStyle(view)
	const sidebarContent = container.querySelector('.sidebar-content')

	expect(styles.height).toBe('100%')
	expect(styles.getPropertyValue('--sidebar-width').trim()).toBe('400px')
	expect(styles.getPropertyValue('--color-sidebar-background').trim()).toBe(
		'var(--mdc-theme-background)'
	)
	expect(styles.getPropertyValue('--color-canvas-background').trim()).toBe(
		'#f3ecda'
	)
	expect(sidebarContent).toBeInstanceOf(HTMLElement)
	expect(sidebarContent?.classList.contains('bg-background')).toBe(false)
	expect(styles.getPropertyValue('--color-message-goose').trim()).toBe(
		'#288409'
	)
	expect(styles.getPropertyValue('--color-message-mms').trim()).toBe(
		'#3253a8'
	)
	expect(
		styles.getPropertyValue('--color-message-sampledvalues').trim()
	).toBe('#c73c61')
})

it('GIVEN valid SCL WHEN TelemetryView renders THEN it renders the sidebar and document IED nodes', async () => {
	render(TelemetryView, { root: parseSCL(sclMockA).documentElement })

	expect(await screen.findByRole('button', { name: 'IED1' })).toBeTruthy()
	expect(screen.getByRole('button', { name: 'IED2' })).toBeTruthy()
	expect(
		screen.getByRole('complementary', {
			name: 'Communication filters'
		})
	).toBeTruthy()
})

it('GIVEN a selected IED WHEN the document is replaced THEN re-extraction replaces nodes and clears selection', async () => {
	filterState.update((state) => ({
		...state,
		selectedIEDs: [
			{
				id: 'old',
				label: 'IED1',
				children: [],
				edges: [],
				details: {
					logicalNodes: [],
					dataObjects: [],
					dataAttributes: []
				},
				bays: new Set(),
				bayLabelHeight: 15,
				bayLabelGap: 2,
				iedHeight: 40
			}
		]
	}))
	const view = render(TelemetryView, {
		root: parseSCL(sclMockA).documentElement
	})

	await screen.findByRole('button', { name: 'IED1' })
	await view.rerender({
		root: parseSCL(sclMockB).documentElement
	})

	expect(await screen.findByRole('button', { name: 'PubMms' })).toBeTruthy()
	expect(screen.queryByRole('button', { name: 'IED1' })).toBeNull()
	expect(get(filterState).selectedIEDs).toEqual([])
})

it('GIVEN no document WHEN TelemetryView has no root THEN it renders neither diagram nor sidebar', () => {
	render(TelemetryView, {
		root: undefined as unknown as Element,
		showSidebar: true
	})

	expect(
		screen.queryByRole('complementary', {
			name: 'Communication filters'
		})
	).toBeNull()
	expect(screen.queryByRole('button', { name: 'IED1' })).toBeNull()
})
