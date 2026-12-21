<script lang="ts">
import { Button } from '@oscd-plugins/core-ui-svelte'
import Braces from 'lucide-svelte/icons/braces'
import CircleHelp from 'lucide-svelte/icons/circle-help'
import { openDialog } from '@/ui/components/dialog/open-dialog'
import PlaceholderHelpDialog from '@/ui/components/dialog/placeholder-help-dialog.svelte'
import Tooltip from '@/ui/components/tooltip/tooltip.svelte'
import TableColumn from './table-column.svelte'

interface Props {
	content?: string
	onContentChange: (newContent: string) => void
}

let { content = '', onContentChange }: Props = $props()

let data = $state([
	['', ''],
	['', ''],
	['', ''],
	['', '']
])

let selectedCell = $state({
	column: 0,
	row: 0
})

if (content.trim()) {
	data = JSON.parse(content)
}

function updateData(column: number, row: number, value: string) {
	data[column][row] = value
	onContentChange(JSON.stringify(data))
}

function insertPlaceholder() {
	const { column, row } = selectedCell
	data[column][row] = '{{ //default: }}'
}
</script>


<div class="table-element"> 
    <div class="flex gap-1">
        <Tooltip text="Insert&nbsp;Placeholder">
            <Button.Root variant="ghost" size="icon" class="size-8" aria-label="Insert Placeholder" onclick={insertPlaceholder}>
                <Braces />
            </Button.Root>
        </Tooltip>
        <Tooltip text="Placeholder&nbsp;Help">
            <Button.Root variant="ghost" size="icon" class="size-8" aria-label="Placeholder Help" onclick={() => openDialog(PlaceholderHelpDialog)}>
                <CircleHelp />
            </Button.Root>
        </Tooltip>
    </div>
    <div class="table-element-grid">
        {#each data as column, columnIndex}
            <TableColumn bind:data={data[columnIndex]} 
                {columnIndex} 
                focus={e => selectedCell = e}
                inputChange={e => updateData(columnIndex, e.row, e.value)} 
                rows={column.length}/>
        {/each}
    </div>
</div>



<style>
    .table-element-grid {
        display: flex;
        gap: 0.5rem;
        margin-top: 0.5rem;
    }
</style>