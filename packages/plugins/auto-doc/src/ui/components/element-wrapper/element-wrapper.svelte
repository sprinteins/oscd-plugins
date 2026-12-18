<script lang="ts">
import { Button } from '@oscd-plugins/core-ui-svelte'
import ArrowDown from 'lucide-svelte/icons/arrow-down'
import ArrowUp from 'lucide-svelte/icons/arrow-up'
import Copy from 'lucide-svelte/icons/copy'
import Trash2 from 'lucide-svelte/icons/trash-2'
import { MOVE_BLOCK_DIRECTION } from '@/constants'

interface Props {
	//Prop
	elementId: string
	children?: import('svelte').Snippet
	duplicateBlock(elementId: string): void
	moveBlock(elementId: string, direction: number): void
	deleteBlock(elementId: string): void
}

let { elementId, children, duplicateBlock, moveBlock, deleteBlock }: Props =
	$props()

function duplicateBlockElement() {
	duplicateBlock(elementId)
}

function moveBlockElement(direction: number) {
	moveBlock(elementId, direction)
}

function deleteBlockElement() {
	deleteBlock(elementId)
}
</script>



<div class="element-wrapper">
    <div class="action-btns">
        {#each [
            { label: 'Duplicate block', Icon: Copy, onclick: duplicateBlockElement },
            { label: 'Delete block', Icon: Trash2, onclick: deleteBlockElement },
            { label: 'Move block up', Icon: ArrowUp, onclick: () => moveBlockElement(MOVE_BLOCK_DIRECTION.UP) },
            { label: 'Move block down', Icon: ArrowDown, onclick: () => moveBlockElement(MOVE_BLOCK_DIRECTION.DOWN) }
        ] as action (action.label)}
            <Button.Root variant="ghost" size="icon" class="size-8" aria-label={action.label} onclick={action.onclick}>
                <action.Icon />
            </Button.Root>
        {/each}
    </div>
    {@render children?.()}
</div>


<style lang="scss">

    .element-wrapper{
        border-left: 10px solid transparent;
        padding: 0 0 .5rem 1rem;

        &:hover{
            border-color: hsl(var(--secondary));
            transition: .25s all ease;
            background-color: #f5f5f5;


            .action-btns{
                opacity: 1;
                pointer-events: auto;
                transition: .25s all ease;

            }
        }


    }

    .action-btns{
        display: flex;
        justify-content: flex-end;
        opacity: 0;
        pointer-events: none;
    }

    .element-wrapper:focus-within .action-btns{
        opacity: 1;
        pointer-events: auto;
    }

</style>