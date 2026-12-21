// @vitest-environment jsdom

import type { IED } from '@oscd-plugins/core'
import { sclMockA, sclMockB } from '@oscd-plugins/core-api/mocks/v1'
import {
	cleanup,
	render,
	screen,
	waitFor,
	within
} from '@testing-library/svelte'
import userEvent from '@testing-library/user-event'
import { get } from 'svelte/store'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { Config } from '../../../headless/services/_func-layout-calculation/config'
import { generateConnectionLayout } from '../../../headless/services/_func-layout-calculation/node-layout-connections'
import { generateIEDLayout } from '../../../headless/services/_func-layout-calculation/node-layout-ieds'
import {
	defaultPreferences,
	type Preferences,
	preferences$
} from '../../../stores/_store-preferences'
import {
	defaultSelection,
	filterState,
	type SelectedFilter
} from '../../../stores/_store-view-filter'
import type { IEDElkNode, RootNode } from '../diagram'
import TelemetryView from './telemetry-view.svelte'

function createMockLayout(
	ieds: IED.CommunicationInfo[],
	config: Config,
	filter: SelectedFilter,
	preferences: Preferences
): RootNode {
	const edges = generateConnectionLayout(ieds, filter)
	let children = generateIEDLayout(ieds, edges, config)
	if (preferences.isFocusModeOn) {
		children = children.filter((node) => node.isRelevant)
	}

	const bayNodes: IEDElkNode[] = []
	if (preferences.groupByBay) {
		for (const node of children) {
			const bay = node.bays.values().next().value
			if (bay && !bayNodes.some((candidate) => candidate.label === bay)) {
				bayNodes.push({
					...node,
					id: `bay-${bay}`,
					label: bay,
					isBayNode: true,
					children: []
				})
			}
		}
	}

	return {
		id: 'root',
		width: 600,
		height: 400,
		children: [...bayNodes, ...children],
		edges: preferences.isFocusModeOn
			? edges.filter((edge) => edge.isRelevant)
			: edges
	}
}

vi.mock('../../../headless/services/_func-layout-calculation', () => ({
	calculateLayout: vi.fn(
		async (...args: Parameters<typeof createMockLayout>) =>
			createMockLayout(...args)
	)
}))

beforeEach(() => {
	filterState.set(structuredClone(defaultSelection))
	preferences$.set(structuredClone(defaultPreferences))
})

afterEach(() => {
	cleanup()
	filterState.set(structuredClone(defaultSelection))
	preferences$.set(structuredClone(defaultPreferences))
	vi.restoreAllMocks()
})

function parseSCL(scl: string): XMLDocument {
	return new DOMParser().parseFromString(scl, 'application/xml')
}

const workflowSCL = `
<SCL>
	<Substation name="S">
		<VoltageLevel name="V">
			<Bay name="Bay A"><LNode iedName="A"/><LNode iedName="B"/></Bay>
		</VoltageLevel>
	</Substation>
	<IED name="A"><AccessPoint name="P"><Server><LDevice inst="LD">
		<LN0 lnClass="LLN0" inst="">
			<ReportControl name="Outgoing" rptID="A/Outgoing">
				<RptEnabled><ClientLN iedName="B"/></RptEnabled>
			</ReportControl>
			<Inputs>
				<ExtRef iedName="C" serviceType="GOOSE" srcCBName="Incoming"/>
			</Inputs>
		</LN0>
	</LDevice></Server></AccessPoint></IED>
	<IED name="B"/>
	<IED name="C"><AccessPoint name="P"><Server><LDevice inst="LD">
		<LN0 lnClass="LLN0" inst="">
			<GSEControl name="Incoming" datSet="ds"/>
		</LN0>
	</LDevice></Server></AccessPoint></IED>
	<IED name="D"/>
</SCL>`

function connection(label: string): Element {
	const group = screen
		.getAllByText(label)
		.map((element) => element.closest('g'))
		.find((element) => element !== null)
	if (!group) throw new Error(`Missing connection for ${label}`)
	return group
}

async function clickCheckbox(
	user: ReturnType<typeof userEvent.setup>,
	name: string
) {
	await user.click(screen.getByRole('checkbox', { name }))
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
	const user = userEvent.setup()
	const view = render(TelemetryView, {
		root: parseSCL(sclMockA).documentElement
	})

	await user.click(await screen.findByRole('button', { name: 'IED1' }))
	expect(get(filterState).selectedIEDs.map((ied) => ied.label)).toEqual([
		'IED1'
	])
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

it('GIVEN selected IED connections WHEN direction and message filters change THEN the rendered connections reflect those filters', async () => {
	const user = userEvent.setup()
	render(TelemetryView, { root: parseSCL(workflowSCL).documentElement })

	await user.click(await screen.findByRole('button', { name: 'A' }))
	await waitFor(() => {
		expect(
			connection('MMS - Outgoing').classList.contains('irrelevant')
		).toBe(false)
		expect(
			connection('GOOSE - Incoming').classList.contains('irrelevant')
		).toBe(false)
	})

	await user.click(screen.getByRole('button', { name: 'Published' }))
	await waitFor(() => {
		expect(
			connection('MMS - Outgoing').classList.contains('irrelevant')
		).toBe(false)
		expect(
			connection('GOOSE - Incoming').classList.contains('irrelevant')
		).toBe(true)
	})

	await user.click(screen.getByRole('button', { name: 'Published' }))
	await user.click(screen.getByRole('button', { name: 'Subscribed' }))
	await waitFor(() => {
		expect(
			connection('MMS - Outgoing').classList.contains('irrelevant')
		).toBe(true)
		expect(
			connection('GOOSE - Incoming').classList.contains('irrelevant')
		).toBe(false)
	})

	await clickCheckbox(user, 'GOOSE')
	await waitFor(() => {
		expect(
			connection('GOOSE - Incoming').classList.contains('irrelevant')
		).toBe(true)
	})
})

it('GIVEN selected IEDs WHEN focus and bay grouping change THEN the rendered nodes and bay group change', async () => {
	const user = userEvent.setup()
	render(TelemetryView, { root: parseSCL(workflowSCL).documentElement })

	await user.click(await screen.findByRole('button', { name: 'A' }))
	expect(screen.getByRole('button', { name: 'D' })).toBeTruthy()
	expect(
		within(screen.getByTestId('bay-Bay A')).getByText('Bay A')
	).toBeTruthy()

	await clickCheckbox(user, 'Focus on selected IEDs')
	await waitFor(() => {
		expect(screen.queryByRole('button', { name: 'D' })).toBeNull()
		expect(screen.getByRole('button', { name: 'A' })).toBeTruthy()
	})

	await clickCheckbox(user, 'Group IEDs by bay')
	await waitFor(() => {
		expect(screen.queryByTestId('bay-Bay A')).toBeNull()
		expect(screen.getByRole('button', { name: 'A' })).toBeTruthy()
	})
})
