<script lang="ts">
import { Button, pluginGlobalStore } from '@oscd-plugins/core-ui-svelte'
import Plus from 'lucide-svelte/icons/plus'
import {
	createTableData,
	getBlockMove
} from '@/headless/template-blocks.headless'
import { docTemplatesStore } from '@/stores'
import CreateTableDialog from '@/ui/components/dialog/create-table-dialog.svelte'
import { openDialog } from '@/ui/components/dialog/open-dialog'
import ElementWrapper from '@/ui/components/element-wrapper/element-wrapper.svelte'
import ImageElement from '@/ui/components/elements/image-element/image-element.svelte'
import NetworkElement from '@/ui/components/elements/network-element/network-element.svelte'
import SignalListElement from '@/ui/components/elements/signal-list-element/signal-list-element.svelte'
import TableElement from '@/ui/components/elements/table-element/table-element.svelte'
import TextElement from '@/ui/components/elements/text-element/text-element.svelte'
import type {
	BlockElement,
	ElementMap,
	ElementType
} from '@/ui/components/elements/types.elements'
import CommunicationElement from '../elements/communication-element/communication-element.svelte'

interface Props {
	// Prop
	template: Element
}

let { template }: Props = $props()

const allBlocks = $derived.by(() => {
	// Editcount is referenced to trigger updates on changes
	pluginGlobalStore.editCount
	return Array.from(template.querySelectorAll('Block'))
})

let mappedBlocks = $derived(
	allBlocks.map((block) => {
		return {
			id: block.getAttribute('id') as string,
			type: block.getAttribute('type') as ElementType,
			content: block.textContent
		} as BlockElement
	})
)

let isElementsChoiceVisible = $state(false)

let blockElements = $derived(mappedBlocks)
const componentMap: ElementMap = {
	text: TextElement,
	image: ImageElement,
	signalList: SignalListElement,
	table: TableElement,
	network: NetworkElement,
	communication: CommunicationElement
}

function createTableElement(rows: number, columns: number) {
	const id = addElement('table')
	handleContentChange(id, JSON.stringify(createTableData(rows, columns)))
}

function addElement(type: ElementType) {
	return docTemplatesStore.addBlockToDocumentTemplate(template, type)
}

function duplicateBlockElement(elementId: string) {
	const position =
		blockElements.findIndex((element) => element.id === elementId) + 1
	docTemplatesStore.duplicateBlockFromDocumentTemplate(
		template,
		elementId,
		position
	)
}

function moveBlockElement(elementId: string, direction: number) {
	const move = getBlockMove(template, elementId, direction)
	if (!move) {
		return
	}

	docTemplatesStore.moveBlockInDocumentTemplate(
		template,
		elementId,
		move.reference
	)
}

function deleteBlockElement(elementId: string) {
	docTemplatesStore.deleteBlockFromDocumentTemplate(template, elementId)
}

function handleContentChange(elementId: string, newContent: string) {
	docTemplatesStore.editBlockContentOfDocumentTemplate(
		template,
		elementId,
		newContent
	)
}
</script>

<div class="template-builder">
  <div class="card">
    <div class="elements-list">
      {#each blockElements as blockElement (blockElement.id)}
        <ElementWrapper
          elementId={blockElement.id}
          duplicateBlock={duplicateBlockElement}
          deleteBlock={deleteBlockElement}
          moveBlock={moveBlockElement}
        >
          {@const SvelteComponent = componentMap[blockElement.type]}
          <SvelteComponent
            content={blockElement.content}
            onContentChange={(newContent: string) =>
              handleContentChange(blockElement.id, newContent)}
          />
        </ElementWrapper>
      {/each}
    </div>

    <footer>
      <Button.Root
        variant="ghost"
        aria-expanded={isElementsChoiceVisible}
        onclick={() => (isElementsChoiceVisible = !isElementsChoiceVisible)}
      >
        <Plus />
        Add element
      </Button.Root>
      <div class="elements-container">
        {#if isElementsChoiceVisible}
          <Button.Root
            variant="outline"
            onclick={() => {
              addElement("text");
            }}>Text</Button.Root>
          <Button.Root
            variant="outline"
            onclick={() => {
              addElement("image");
            }}>Image</Button.Root>
          <Button.Root
            variant="outline"
            onclick={() => {
              addElement("signalList");
            }}>Signal List</Button.Root>
          <Button.Root
            variant="outline"
            onclick={() =>
              openDialog(CreateTableDialog, {
                onHandleSubmit: createTableElement,
              })}>Table</Button.Root>
          <Button.Root
            variant="outline"
            onclick={() => {
              addElement("network");
            }}>Network</Button.Root>
          <Button.Root
            variant="outline"
            onclick={() => {
              addElement("communication");
            }}>Communication</Button.Root>
        {/if}
      </div>
    </footer>
  </div>
</div>

<style>
  .template-builder {
    width: 70%;
  }
  .card {
    background-color: white;
    min-height: 50vh;
    overflow-y: auto;
    border-radius: 0.5rem;
    padding: 1.5rem;
    margin-bottom: 2rem;
  }

  .elements-list {
    display: flex;
    flex-direction: column;
  }

  footer {
    margin-top: 2rem;
  }

  .elements-container {
    margin-top: 2rem;
    margin-bottom: 4rem;
    display: flex;
    gap: 1.5rem;
    flex-wrap: wrap;
  }
</style>
