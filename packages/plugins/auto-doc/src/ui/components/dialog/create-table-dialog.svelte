<script lang="ts">
import { Button, Input, Label } from '@oscd-plugins/core-ui-svelte'
import {
	areTableDimensionsValid,
	TABLE_DIMENSIONS
} from '@/headless/template-blocks.headless'
import { closeDialog } from './open-dialog'

interface Props {
	onHandleSubmit?: (rows: number, columns: number) => void
}

let { onHandleSubmit = (_rows: number, _columns: number) => {} }: Props =
	$props()

// Only the column count is user-editable; rows keep their default.
const rows = 2
let columns = $state(4)

const { minColumns, maxColumns } = TABLE_DIMENSIONS

function handleSubmit(event: SubmitEvent) {
	event.preventDefault()
	if (!areTableDimensionsValid(rows, columns)) {
		return
	}

	onHandleSubmit(rows, columns)
	closeDialog('confirm')
}
</script>

<form
  class="flex flex-col gap-4"
  aria-labelledby="create-table-dialog-title"
  aria-describedby="create-table-dialog-content"
  onsubmit={handleSubmit}
>
  <h2 id="create-table-dialog-title" class="text-lg font-semibold">New Table</h2>
  <p id="create-table-dialog-content" class="text-sm text-muted-foreground">
    Specify the dimensions.
  </p>
  <div class="flex flex-col gap-2">
    <Label.Root for="create-table-dialog-columns">Columns</Label.Root>
    <Input.Root
      id="create-table-dialog-columns"
      type="number"
      min={minColumns}
      max={maxColumns}
      bind:value={columns}
    />
  </div>
  <div class="flex justify-end gap-2">
    <Button.Root variant="ghost" onclick={() => closeDialog('cancel')}>Cancel</Button.Root>
    <Button.Root type="submit">Add</Button.Root>
  </div>
</form>
