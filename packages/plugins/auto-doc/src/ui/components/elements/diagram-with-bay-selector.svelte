<script lang="ts">
import { IEDService } from '@oscd-plugins/core'
import {
	Button,
	Checkbox,
	Label,
	pluginGlobalStore,
	RadioGroup
} from '@oscd-plugins/core-ui-svelte'
import ChevronDown from 'lucide-svelte/icons/chevron-down'
import { onMount } from 'svelte'

interface Props {
	selectedBays: Set<string>
	onchange?: () => void
}

let { selectedBays = $bindable(new Set<string>()), onchange }: Props = $props()

const id = $props.id()
let availableBays: string[] = $state([])
let mode = $state(selectedBays.size > 0 ? 'bay' : 'all')
let isMenuOpen = $state(false)
let root: HTMLElement | undefined = $state()
let trigger: HTMLButtonElement | null = $state(null)

function closeOnOutsideClick(event: MouseEvent) {
	if (isMenuOpen && root && !event.composedPath().includes(root)) {
		isMenuOpen = false
	}
}

function onModeChange(value: string) {
	mode = value
	if (value === 'all') {
		selectedBays = new Set()
		isMenuOpen = false
		onchange?.()
	}
}

function toggleBaySelection(bay: string) {
	const next = new Set(selectedBays)
	if (next.has(bay)) next.delete(bay)
	else next.add(bay)
	selectedBays = next
	onchange?.()
}

const dropdownText = $derived(
	mode === 'all' || selectedBays.size === 0
		? 'Select bays...'
		: selectedBays.size === 1
			? Array.from(selectedBays)[0]
			: `${selectedBays.size} bays selected`
)

onMount(() => {
	if (!pluginGlobalStore.xmlDocument) return
	try {
		const service = new IEDService(
			pluginGlobalStore.xmlDocument.documentElement
		)
		availableBays = Array.from(service.Bays())
	} catch (error) {
		console.error('Failed to load bays from IEDService', error)
	}
})
</script>

<svelte:window onclick={closeOnOutsideClick} />

<div class="diagram-bay-selector">
	<RadioGroup.Root value={mode} onValueChange={onModeChange} aria-label="Bay selection mode">
		<div class="flex items-center gap-2">
			<RadioGroup.Item id="{id}-all" value="all" />
			<Label.Root for="{id}-all">All bays</Label.Root>
		</div>
		<div class="flex items-center gap-2">
			<RadioGroup.Item id="{id}-bay" value="bay" />
			<Label.Root for="{id}-bay">Bay selection</Label.Root>
		</div>
	</RadioGroup.Root>

	<div
		class="bay-select-wrapper"
		bind:this={root}
		role="presentation"
		onkeydown={(event) => {
			if (event.key === 'Escape' && isMenuOpen) {
				isMenuOpen = false
				trigger?.focus()
			}
		}}
	>
		<Button.Root
			bind:ref={trigger}
			variant="outline"
			class="w-full justify-between"
			disabled={mode === 'all'}
			aria-label="Select bays"
			aria-expanded={isMenuOpen}
			aria-controls="{id}-bay-list"
			onclick={() => (isMenuOpen = !isMenuOpen)}
		>
			<span class="truncate">{dropdownText}</span>
			<ChevronDown />
		</Button.Root>
		{#if isMenuOpen}
			<div id="{id}-bay-list" class="bay-list" role="group" aria-label="Available bays">
				{#each availableBays as bay, index (bay)}
					<div class="flex items-center gap-2">
						<Checkbox.Root
							id="{id}-bay-{index}"
							checked={selectedBays.has(bay)}
							onCheckedChange={() => toggleBaySelection(bay)}
						/>
						<Label.Root for="{id}-bay-{index}">{bay}</Label.Root>
					</div>
				{:else}
					<p>No bays available</p>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.diagram-bay-selector {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		margin-bottom: 1rem;
	}

	.bay-select-wrapper {
		position: relative;
		max-width: 400px;
	}

	.bay-list {
		position: absolute;
		z-index: 50;
		top: calc(100% + 0.25rem);
		width: 100%;
		max-height: 300px;
		overflow-y: auto;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		padding: 0.75rem;
		border: 1px solid hsl(var(--border));
		border-radius: var(--radius);
		background: hsl(var(--popover));
		color: hsl(var(--popover-foreground));
		box-shadow: 0 4px 8px rgb(0 0 0 / 0.15);
	}
</style>
