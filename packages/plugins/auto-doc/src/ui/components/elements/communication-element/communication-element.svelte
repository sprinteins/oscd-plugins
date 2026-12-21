<script lang="ts">
import { TelemetryView } from '@oscd-plugins/communication-explorer/lib'
import { MESSAGE_TYPE } from '@oscd-plugins/core'
import {
	Button,
	Checkbox,
	Input,
	Label,
	pluginGlobalStore
} from '@oscd-plugins/core-ui-svelte'
import CircleHelp from 'lucide-svelte/icons/circle-help'
import Plus from 'lucide-svelte/icons/plus'
import Trash2 from 'lucide-svelte/icons/trash-2'
import { tick } from 'svelte'
import IedPatternHelpDialog from '@/ui/components/dialog/ied-pattern-help-dialog.svelte'
import { openDialog } from '@/ui/components/dialog/open-dialog'
import NoXmlWarning from '../../no-xml-warning/no-xml-warning.svelte'
import DiagramWithBaySelector from '../diagram-with-bay-selector.svelte'
import type {
	CommunicationElementParameters,
	ConnectionFilter,
	MessageTypeRow
} from './types.communication'

interface Props {
	onContentChange: (newContent: string) => void
	triggerDiagramReady?: () => void
	content?: string
}

let { onContentChange, triggerDiagramReady, content = '' }: Props = $props()
const id = $props.id()

const DEFAULT_ZOOM = 1.0
const DEFAULT_WIDTH = 800
const DEFAULT_HEIGHT = 600
const ZOOM_PADDING_FACTOR = 0.9

let initialParams: CommunicationElementParameters | null = null

if (content) {
	try {
		initialParams = JSON.parse(content) as CommunicationElementParameters
	} catch (e) {
		console.warn(
			'[CommunicationElement] Failed to parse stored parameters:',
			e
		)
	}
}

let htmlRoot: HTMLElement | null = $state(null)
let selectedBays: Set<string> = $state(
	initialParams ? new Set(initialParams.selectedBays) : new Set<string>()
)
let calculatedZoom = $state(initialParams?.zoom ?? 1.0)
let diagramDimensions = $state<{ width: number; height: number } | null>(
	initialParams?.diagramDimensions ?? null
)

let showLegend = $state(initialParams?.showLegend ?? false)
let showBayList = $state(initialParams?.showBayList ?? false)
let showIEDList = $state(initialParams?.showIEDList ?? false)

let nextRowId = $state(1)

function initializeMessageTypeRows(): MessageTypeRow[] {
	if (
		initialParams?.messageTypeRows &&
		initialParams.messageTypeRows.length > 0
	) {
		const maxId = Math.max(
			...initialParams.messageTypeRows.map((row) => row.id)
		)
		nextRowId = maxId + 1
		return initialParams.messageTypeRows
	}

	const defaultMessageTypes = [
		MESSAGE_TYPE.GOOSE,
		MESSAGE_TYPE.MMS,
		MESSAGE_TYPE.SampledValues,
		MESSAGE_TYPE.Unknown
	]

	const rows = defaultMessageTypes.map((messageType, index) => ({
		id: index + 1,
		enabled: true,
		messageType,
		sourceIEDPattern: '',
		targetIEDPattern: ''
	}))

	nextRowId = rows.length + 1
	return rows
}

let messageTypeRows: MessageTypeRow[] = $state(initializeMessageTypeRows())

function addMessageTypeRow() {
	messageTypeRows = [
		...messageTypeRows,
		{
			id: nextRowId++,
			enabled: true,
			messageType: MESSAGE_TYPE.GOOSE,
			sourceIEDPattern: '',
			targetIEDPattern: ''
		}
	]
	saveParameters()
}

function removeMessageTypeRow(id: number) {
	messageTypeRows = messageTypeRows.filter((row) => row.id !== id)
	saveParameters()
}

function buildConnectionFilters(
	messageTypeRows: MessageTypeRow[]
): ConnectionFilter[] {
	return messageTypeRows
		.filter((row) => row.enabled)
		.map((row) => ({
			sourceIEDPattern: row.sourceIEDPattern,
			targetIEDPattern: row.targetIEDPattern,
			messageType: row.messageType
		}))
}

let connectionFilters = $derived.by(() => {
	return buildConnectionFilters(messageTypeRows)
})

function calculateFitToContainerZoom(): number {
	if (!htmlRoot || !diagramDimensions) return DEFAULT_ZOOM

	const containerWidth = htmlRoot.offsetWidth || DEFAULT_WIDTH
	const containerHeight = htmlRoot.offsetHeight || DEFAULT_HEIGHT

	const diagramWidth = diagramDimensions.width
	const diagramHeight = diagramDimensions.height

	if (diagramWidth === 0 || diagramHeight === 0) return DEFAULT_ZOOM

	const widthRatio = containerWidth / diagramWidth
	const heightRatio = containerHeight / diagramHeight

	return Math.min(widthRatio, heightRatio) * ZOOM_PADDING_FACTOR
}

function handleDiagramSizeCalculated(width: number, height: number) {
	diagramDimensions = { width, height }
	calculatedZoom = calculateFitToContainerZoom()
	saveParameters()
}

function saveParameters(): void {
	const params: CommunicationElementParameters = {
		selectedBays: Array.from(selectedBays),
		messageTypeRows,
		showLegend,
		showBayList,
		showIEDList,
		zoom: calculatedZoom,
		diagramDimensions
	}
	onContentChange(JSON.stringify(params))
}

$effect(() => {
	if (!htmlRoot) return
	tick().then(() => triggerDiagramReady?.())
})
</script>

{#if pluginGlobalStore.xmlDocument}

	<div class="diagram-configuration">
		<div>Bay selection</div>
		<DiagramWithBaySelector bind:selectedBays onchange={saveParameters} />
		<div>Further details</div>
		<div class="further-details-options">
			<div class="flex items-center gap-2">
				<Checkbox.Root id="{id}-legend" checked={showLegend} onCheckedChange={(checked) => { showLegend = checked; saveParameters() }} />
				<Label.Root for="{id}-legend">Show legend</Label.Root>
			</div>
			<div class="flex items-center gap-2">
				<Checkbox.Root id="{id}-bay-list" checked={showBayList} onCheckedChange={(checked) => { showBayList = checked; saveParameters() }} />
				<Label.Root for="{id}-bay-list">Show list of bays</Label.Root>
			</div>
			<div class="flex items-center gap-2">
				<Checkbox.Root id="{id}-ied-list" checked={showIEDList} onCheckedChange={(checked) => { showIEDList = checked; saveParameters() }} />
				<Label.Root for="{id}-ied-list">Show list of IEDs and IED details</Label.Root>
			</div>
		</div>

		<div class="communication-matrix-header">
			<div>Communication matrix</div>
			<Button.Root variant="ghost" size="icon" class="size-8" aria-label="Pattern Help" title="Pattern Help" onclick={() => openDialog(IedPatternHelpDialog)}>
				<CircleHelp />
			</Button.Root>
		</div>
		<div class="communication-matrix">
			{#each messageTypeRows as row (row.id)}
				<div class="matrix-row">
					<Checkbox.Root
						checked={row.enabled}
						aria-label="Enable filter row"
						onCheckedChange={(checked) => { row.enabled = checked; saveParameters() }}
					/>
					<div class="row-fields">
						<div class="message-type-field">
							<Label.Root for="{id}-message-{row.id}">Message Type</Label.Root>
							<select id="{id}-message-{row.id}" bind:value={row.messageType} disabled={!row.enabled} onchange={saveParameters}>
								<option value={MESSAGE_TYPE.GOOSE}>GOOSE</option>
								<option value={MESSAGE_TYPE.MMS}>MMS</option>
								<option value={MESSAGE_TYPE.SampledValues}>SampledValues</option>
								<option value={MESSAGE_TYPE.Unknown}>Unknown</option>
							</select>
						</div>
						<div class="pattern-field">
							<Label.Root for="{id}-source-{row.id}">Source IED</Label.Root>
							<Input.Root id="{id}-source-{row.id}" bind:value={row.sourceIEDPattern} disabled={!row.enabled} onchange={saveParameters} placeholder="e.g., *PROT*" />
						</div>
						<div class="pattern-field">
							<Label.Root for="{id}-target-{row.id}">Target IED</Label.Root>
							<Input.Root id="{id}-target-{row.id}" bind:value={row.targetIEDPattern} disabled={!row.enabled} onchange={saveParameters} placeholder="e.g., *BAY*" />
						</div>
					</div>
					{#if messageTypeRows.length > 1}
						<Button.Root variant="ghost" size="icon" aria-label="Remove row" title="Remove row" onclick={() => removeMessageTypeRow(row.id)}>
							<Trash2 />
						</Button.Root>
					{/if}
				</div>
			{/each}
			<div class="add-row-button">
				<Button.Root variant="ghost" size="icon" aria-label="Add filter row" title="Add filter row" onclick={addMessageTypeRow}>
					<Plus />
				</Button.Root>
			</div>
		</div>
	</div>

	<div class="communication-element">
			<div class="communication-preview-wrapper" style="background: hsl(var(--background, 39 45% 91%))" bind:this={htmlRoot}>
				<TelemetryView
					root={pluginGlobalStore.xmlDocument.documentElement}
					showSidebar={false}
					selectedBays={selectedBays.size > 0
						? selectedBays
						: undefined}
					{connectionFilters}
					focusMode={true}
					isOutsidePluginContext={true}
					zoom={calculatedZoom}
					onDiagramSizeCalculated={handleDiagramSizeCalculated}
				/>
			</div>
	</div>
{:else}
	<NoXmlWarning />
{/if}

<style>
	.communication-preview-wrapper {
		width: 100%;
		height: 100%;
		overflow: hidden;
	}

	.communication-preview-wrapper :global(*) {
		pointer-events: none !important;
	}

	.diagram-configuration {
		padding: 1rem;
	}

	.further-details-options {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin-bottom: 1rem;
	}

	.communication-matrix-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.communication-matrix {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin-bottom: 1rem;
		margin-top: 0.5rem;
	}

	.matrix-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.row-fields {
		display: flex;
		gap: 0.5rem;
		flex: 1;
		align-items: center;
	}

	.pattern-field {
		min-width: 0;
		flex: 1;
	}

	.message-type-field {
		min-width: 180px;
		max-width: 180px;
	}

	.message-type-field, .pattern-field {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	select {
		height: 2.5rem;
		width: 100%;
		border: 1px solid hsl(var(--input));
		border-radius: calc(var(--radius) - 2px);
		background: hsl(var(--background));
		padding: 0 0.75rem;
		color: hsl(var(--foreground));
	}

	select:focus-visible {
		outline: 2px solid hsl(var(--ring));
		outline-offset: 2px;
	}

	select:disabled {
		cursor: not-allowed;
		opacity: 0.5;
	}

	@media (max-width: 700px) {
		.row-fields {
			flex-wrap: wrap;
		}

		.pattern-field {
			min-width: 10rem;
		}
	}
	.add-row-button {
		display: flex;
		justify-content: center;
		padding: 0.5rem;
	}
</style>
