<script lang="ts">
import { Button } from '@oscd-plugins/core-ui-svelte'
import type { Component, ComponentType } from 'svelte'
import { tick } from 'svelte'

type ActionMenuItem = {
	label: string
	onSelect: () => void
	disabled?: boolean
	title?: string
}

interface Props {
	label: string
	items: ActionMenuItem[]
	// lucide-svelte icons are still class components
	icon?: Component | ComponentType
	disabled?: boolean
	align?: 'start' | 'end'
}

let {
	label,
	items,
	icon: Icon,
	disabled = false,
	align = 'start'
}: Props = $props()

let isOpen = $state(false)
let root: HTMLElement | undefined = $state()
let trigger: HTMLButtonElement | null = $state(null)
let menu: HTMLUListElement | undefined = $state()

// composedPath keeps outside detection correct inside the plugin's shadow root.
function closeOnOutsideClick(event: MouseEvent) {
	if (isOpen && root && !event.composedPath().includes(root)) {
		isOpen = false
	}
}

function selectItem(item: ActionMenuItem) {
	isOpen = false
	trigger?.focus()
	item.onSelect()
}

async function toggleMenu() {
	isOpen = !isOpen
	if (isOpen) {
		await tick()
		menu?.querySelector<HTMLButtonElement>('button:not(:disabled)')?.focus()
	}
}

function handleKeydown(event: KeyboardEvent) {
	if (!isOpen) return
	if (event.key === 'Escape' || event.key === 'Tab') {
		if (event.key === 'Escape') {
			event.preventDefault()
			event.stopPropagation()
		}
		isOpen = false
		// Native Tab navigation continues from the trigger in either direction.
		trigger?.focus()
		return
	}
	if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return
	const buttons = Array.from(
		menu?.querySelectorAll<HTMLButtonElement>('button:not(:disabled)') ?? []
	)
	if (!buttons.length) return
	event.preventDefault()
	const index = buttons.findIndex((button) => button === event.target)
	const next =
		event.key === 'Home'
			? 0
			: event.key === 'End'
				? buttons.length - 1
				: event.key === 'ArrowDown'
					? (index + 1) % buttons.length
					: (index <= 0 ? buttons.length : index) - 1
	buttons[next].focus()
}
</script>

<svelte:window onclick={closeOnOutsideClick} />

<div
  class="relative inline-block"
  bind:this={root}
  role="presentation"
  onkeydown={handleKeydown}
  onfocusout={(event) => {
    if (event.relatedTarget instanceof Node && !root?.contains(event.relatedTarget)) {
      isOpen = false
    }
  }}
>
  <Button.Root
    bind:ref={trigger}
    aria-haspopup="menu"
    aria-expanded={isOpen}
    {disabled}
    onclick={toggleMenu}
  >
    {#if Icon}<Icon />{/if}
    {label}
  </Button.Root>
  {#if isOpen}
    <ul
      bind:this={menu}
      role="menu"
      aria-label={label}
      class={[
        'absolute z-50 mt-1 min-w-40 rounded-md border bg-popover p-1 text-popover-foreground shadow-md',
        align === 'end' ? 'right-0' : 'left-0'
      ]}
    >
      {#each items as item (item.label)}
        <li role="none">
          <button
            type="button"
            role="menuitem"
            tabindex="-1"
            class="w-full cursor-pointer rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50"
            title={item.title}
            disabled={item.disabled}
            onclick={() => selectItem(item)}
          >
            {item.label}
          </button>
        </li>
      {/each}
    </ul>
  {/if}
</div>
