<script lang="ts">
import { Button } from '@oscd-plugins/core-ui-svelte'
import type { InvalditiesReport } from '@/stores'
import { closeDialog } from './open-dialog'

interface Props {
	reports?: InvalditiesReport[]
	/** Shows "Generate anyway"; the caller generates when the dialog resolves with `'confirm'`. */
	canConfirm?: boolean
}

let { reports = [], canConfirm = false }: Props = $props()

function groupReports(reports: InvalditiesReport[]) {
	const named = new Map<string, Map<string, number>>()
	const unnamed = new Map<string, number>()

	for (const r of reports) {
		if (!r.IEDName.trim()) {
			unnamed.set(r.invalidities, (unnamed.get(r.invalidities) ?? 0) + 1)
		} else {
			if (!named.has(r.IEDName)) named.set(r.IEDName, new Map())
			const msgs = named.get(r.IEDName)
			if (msgs)
				msgs.set(r.invalidities, (msgs.get(r.invalidities) ?? 0) + 1)
		}
	}

	return { named, unnamed }
}

function formatMsg(msg: string, count: number) {
	return count > 1 ? `  (${count}x) ${msg}` : `  ${msg}`
}

function reportsToText(reports: InvalditiesReport[]): string {
	const { named, unnamed } = groupReports(reports)
	const sections: string[] = []

	for (const [ied, msgs] of named) {
		sections.push(
			`${ied}:\n${[...msgs.entries()].map(([msg, count]) => formatMsg(msg, count)).join('\n')}`
		)
	}

	if (unnamed.size > 0) {
		sections.push(
			`(no IED name):\n${[...unnamed.entries()].map(([msg, count]) => formatMsg(msg, count)).join('\n')}`
		)
	}

	return sections.join('\n\n')
}

let reportsAsText = $derived(reportsToText(reports))
</script>

<section
    aria-labelledby="invalidities-report-dialog-title"
    aria-describedby="invalidities-report-dialog-content"
>
    <h2 id="invalidities-report-dialog-title" class="mb-4 text-lg font-semibold">Signal List Warnings</h2>
    <div id="invalidities-report-dialog-content" class="text-sm">
        <p>The following issues were found while processing the signal list:</p>
        <textarea
            readonly
            class="reports-textarea"
            value={reportsAsText}
            aria-label="Invalidities report — select all and copy with Ctrl+A / Cmd+A"
        ></textarea>
        <p class="copy-hint">Select all with Ctrl+A (or Cmd+A) to copy.</p>
    </div>
    <div class="mt-4 flex justify-end gap-2">
        {#if canConfirm}
            <Button.Root variant="ghost" onclick={() => closeDialog('cancel')}>Cancel</Button.Root>
            <Button.Root onclick={() => closeDialog('confirm')}>Generate anyway</Button.Root>
        {:else}
            <Button.Root onclick={() => closeDialog('cancel')}>Close</Button.Root>
        {/if}
    </div>
</section>

<style>
    .reports-textarea {
        width: 100%;
        min-height: 12rem;        
        max-height: 20rem;
        resize: none;
        font-family: monospace;
        font-size: 0.85rem;
        padding: 0.5rem;
        border: 1px solid #ccc;
        border-radius: 4px;
        background-color: #f9f9f9;
        box-sizing: border-box;
        margin-top: 0.5rem;
    }

    .copy-hint {
        margin-top: 0.25rem;
        font-size: 0.75rem;
        color: #666;
    }
</style>
