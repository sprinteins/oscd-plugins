<script lang="ts">
import { Input } from '@oscd-plugins/core-ui-svelte'

import { debounce } from '@/utils'

interface Props {
	rows?: number
	data?: any
	columnIndex: number
	focus: (args: { column: number; row: number }) => void
	inputChange: (args: { value: string; row: number }) => void
}

let {
	rows = 2,
	data = $bindable(['', '']),
	columnIndex,
	focus,
	inputChange
}: Props = $props()

const ONE_SECOND_IN_MS = 1000

const debounceUserInput = debounce(handleInputChange, ONE_SECOND_IN_MS)

// The first row is the header row.
function getCellClass(row: number) {
	return row === 0 ? 'bg-muted font-medium' : ''
}

function handleFocus(row: number) {
	focus({ column: columnIndex, row })
}

function handleInputChange(row: number, value: string) {
	inputChange({ row, value })
}
</script>


<div class="table-column">
    {#each { length: rows } as _, row}
        <Input.Root
            bind:value={data[row]}
            class={getCellClass(row)}
            aria-label={`Table cell column ${columnIndex + 1}, row ${row + 1}`}
            onfocus={() => handleFocus(row)}
            oninput={(e: Event & { currentTarget: HTMLInputElement }) =>
                debounceUserInput(row, e.currentTarget.value)}
        />
    {/each}
</div>

<style>
    .table-column {
        display: flex;
        flex-direction: column;
        
        width: 100%;
        gap: 0.5rem;
    }
</style>