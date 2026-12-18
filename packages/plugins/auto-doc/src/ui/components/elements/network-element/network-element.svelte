<script lang="ts">
import { pluginGlobalStore } from '@oscd-plugins/core-ui-svelte'
import { NetworkExplorer } from '@oscd-plugins/network-explorer/lib'
import NoXmlWarning from '../../no-xml-warning/no-xml-warning.svelte'
import DiagramWithBaySelector from '../diagram-with-bay-selector.svelte'
import type { NetworkElementParameters } from './types.network'

interface Props {
	onContentChange: (newContent: string) => void
	triggerDiagramReady?: () => void
	content?: string
}

let { onContentChange, triggerDiagramReady, content = '' }: Props = $props()

let initialParams: NetworkElementParameters | null = null

if (content) {
	try {
		initialParams = JSON.parse(content) as NetworkElementParameters
	} catch (e) {
		console.warn('[NetworkElement] Failed to parse stored parameters:', e)
	}
}

let htmlRoot: HTMLElement | null = $state(null)
let selectedBays: Set<string> = $state(
	initialParams ? new Set(initialParams.selectedBays) : new Set<string>()
)

function saveParameters(): void {
	const params: NetworkElementParameters = {
		selectedBays: Array.from(selectedBays)
	}
	onContentChange(JSON.stringify(params))
}

$effect(() => {
	if (htmlRoot && triggerDiagramReady) {
		triggerDiagramReady()
	}
})
</script>

{#if pluginGlobalStore.xmlDocument}
	<div class="communication-element" bind:this={htmlRoot}>
		<DiagramWithBaySelector bind:selectedBays onchange={saveParameters} />
			<div class="network-preview-wrapper" style="width: 100%; aspect-ratio: 3 / 2; background: hsl(var(--background, 39 45% 91%))">
				<NetworkExplorer
					doc={pluginGlobalStore.xmlDocument}
					isOutsidePluginContext={true}
					selectedBays={selectedBays.size > 0
						? selectedBays
						: undefined}
				/>
			</div>
	</div>
{:else}
	<NoXmlWarning />
{/if}

<style>
	.network-preview-wrapper {
		--color-white: var(--oscd-theme-base3, #f9f7f1);
		--color-cyan: var(--oscd-theme-primary, #2aa198);
		--color-red: var(--oscd-theme-error, #b00020);
	}

	.network-preview-wrapper :global(*) {
		pointer-events: none !important;
	}

	.network-preview-wrapper :global(.svelte-flow) {
		background-color: transparent !important;
	}

	.network-preview-wrapper :global(.svelte-flow__background) {
		background-color: transparent !important;
	}
</style>
