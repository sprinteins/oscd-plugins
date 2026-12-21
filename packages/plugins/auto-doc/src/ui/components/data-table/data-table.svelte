<script lang="ts">
import { Button, Table } from '@oscd-plugins/core-ui-svelte'
import Copy from 'lucide-svelte/icons/copy'
import Download from 'lucide-svelte/icons/download'
import Pencil from 'lucide-svelte/icons/pencil'
import Trash2 from 'lucide-svelte/icons/trash-2'
import Tooltip from '@/ui/components/tooltip/tooltip.svelte'
import Truncate from '@/ui/components/truncate/truncate.svelte'
import type { Template } from '@/ui/components/views/template-overview/types.template-overview'

interface Props {
	allTemplates: Template[]
	deleteTemplate: (id: string) => void
	editTemplate: (id: string) => void
	downloadTemplate: (id: string) => void
	duplicateTemplate: (id: string) => void
}

let {
	allTemplates,
	deleteTemplate,
	editTemplate,
	downloadTemplate,
	duplicateTemplate
}: Props = $props()

function isInvalidDate(date: Date) {
	return Number.isNaN(date.getTime())
}

function formatDate(date: Date, defaultString = '-'): string {
	if (isInvalidDate(date)) {
		return defaultString
	}

	return `${getDD_MM_YYYYFromDate(date)}, ${getHH_MM_FromDate(date)}`
}

function getHH_MM_FromDate(date: Date): string {
	const timeOptions: Intl.DateTimeFormatOptions = {
		hour: 'numeric',
		minute: '2-digit'
	}

	const extractedHH_MM = new Intl.DateTimeFormat('en-US', timeOptions).format(
		date
	)
	return extractedHH_MM
}
function getDD_MM_YYYYFromDate(date: Date): string {
	const dateOptions: Intl.DateTimeFormatOptions = {
		month: '2-digit' as const,
		day: '2-digit' as const,
		year: 'numeric' as const
	}

	const DD_MM_YYYY = new Date(date).toLocaleDateString('de-DE', dateOptions)
	return DD_MM_YYYY
}
</script>



{#snippet actionButton(label: string, Icon: typeof Pencil, onclick: () => void)}
    <Button.Root variant="ghost" size="icon" class="size-8" aria-label={label} {onclick}>
        <Icon />
    </Button.Root>
{/snippet}

<div class="table-container">
    {#if allTemplates.length === 0}
        <div>There are currently no templates available</div>
    {:else}
    <div class="table-card rounded-lg border border-border">
        <Table.Root>
            <Table.Header>
                <Table.Row>
                    <Table.Head class="w-1/4">Name</Table.Head>
                    <Table.Head class="w-[15%]">Last Edited</Table.Head>
                    <Table.Head class="w-2/5">Description</Table.Head>
                    <Table.Head><span class="sr-only">Actions</span></Table.Head>
                </Table.Row>
            </Table.Header>
            <Table.Body>
                {#each allTemplates as template (template.id)}
                    <Table.Row>
                        <Table.Cell>
                            <Truncate text={template.name} maxChars={40} tooltipPosition="top"/>
                        </Table.Cell>
                        <Table.Cell>{formatDate(template.lastEdited)}</Table.Cell>
                        <Table.Cell>
                            <Truncate text={template.description} maxChars={100} tooltipPosition="top"/>
                        </Table.Cell>
                        <Table.Cell>
                        <div class="action-btns">
                            <Tooltip text="Edit" position="right" isPositionModified={true}>
                                {@render actionButton('Edit', Pencil, () => editTemplate(template.id))}
                            </Tooltip>
                            <Tooltip text="Delete" position="left" isPositionModified={true}>
                                {@render actionButton('Delete', Trash2, () => deleteTemplate(template.id))}
                            </Tooltip>
                            <Tooltip text="Duplicate" position="left" isPositionModified={true}>
                                {@render actionButton('Duplicate', Copy, () => duplicateTemplate(template.id))}
                            </Tooltip>
                            <!-- ! &nbsp; - No-Break Space. Verhindert den Umbruch des Tooltips. Wenn nicht verwendet, wird das zweite Wort vom Border der Zeile(Spalte) abgeschnitten. -->
                            <Tooltip text="Generate&nbsp;Document" position="left" isPositionModified={true}>
                                {@render actionButton('Generate Document', Download, () => downloadTemplate(template.id))}
                            </Tooltip>
                        </div>
                        </Table.Cell>
                    </Table.Row>
                {/each}
            </Table.Body>
        </Table.Root>
    </div>
{/if}
</div>

<style lang="scss">
    .table-container {
       width: 100%;
       display: flex;
       flex-direction: column;
       align-items: center;
    }
    .table-card {
        width: 95%;
        background-color: white;
        overflow: visible;
    }
    .table-card :global(div:has(> table)) {
        overflow: visible;
    }
    .action-btns {
        display: flex;
        justify-content: flex-end;
        gap: 0.25rem;
    }
</style>
