<script lang="ts">
import { Button, Input, Label, Textarea } from '@oscd-plugins/core-ui-svelte'
import ArrowLeft from 'lucide-svelte/icons/arrow-left'
import Pencil from 'lucide-svelte/icons/pencil'
import { onMount } from 'svelte'
import { clickOutside } from '@/actions'
import { pdfGenerator } from '@/pdf'
import { docTemplatesStore } from '@/stores'
import ActionMenu from '@/ui/components/action-menu/action-menu.svelte'
import InvaliditiesReportDialog from '@/ui/components/dialog/invalidities-report-dialog.svelte'
import { openDialog } from '@/ui/components/dialog/open-dialog'
import TemplateBuilder from '@/ui/components/template-builder/template-builder.svelte'
import { type NavigateProps, View } from '../view-navigator/view'

interface Props extends NavigateProps {
	id: string | null
}

let { id, navigate }: Props = $props()

let title = $state('')
let description = $state('')
let isMetadataVisible = $state(false)
let isGenerating = $state(false)
let templateId: string | undefined
let template: Element | null = $state(null)

const NO_TITLE_TEXT = 'Untitled Document'

onMount(() => {
	templateId = id ?? createNewTemplate()

	template = docTemplatesStore.getDocumentTemplate(templateId)

	if (!template) {
		navigateToOverviewPage()
		return
	}

	setInitialTitleAndDescription(template)
})

function setInitialTitleAndDescription(template: Element) {
	title = (template.getAttribute('title') as string) || ''
	description = (template.getAttribute('description') as string) || ''
}

function createNewTemplate(): string {
	return docTemplatesStore.addDocumentTemplate() as string
}

function askForEmptyTitleConfirmation() {
	if (!title) {
		const confirmNavigation = confirm(
			'No title has been provided. Do you want to proceed?'
		)
		if (!confirmNavigation) {
			return
		}
	}
	navigateToOverviewPage()
}

function navigateToOverviewPage() {
	navigate({ view: View.Home })
}

function displayTitleAndDescription(e: MouseEvent) {
	e.stopPropagation()
	isMetadataVisible = true
}
function closeTitleAndDescription() {
	isMetadataVisible = false
	if (templateId) {
		updateTitleAndDescription()
	} else {
		console.error(
			'Template ID is null. Cannot update title and description.'
		)
	}
}
let templateTitle = $derived(title.length === 0 ? NO_TITLE_TEXT : title)

function updateTitleAndDescription() {
	docTemplatesStore.editDocumentTemplateTitleAndDescription(
		templateId as string,
		title,
		description
	)
}

function executePdfGeneration(orientation: 'landscape' | 'portrait') {
	if (!templateId) return
	isGenerating = true
	pdfGenerator
		.downloadAsPdf(templateId, orientation)
		.catch((error) => console.error('Error generating PDF:', error))
		.finally(() => {
			isGenerating = false
		})
}

async function downloadTemplateContent(
	orientation: 'landscape' | 'portrait' = 'portrait'
) {
	if (!templateId || isGenerating) return

	const reports = pdfGenerator.validateTemplate(templateId)
	if (reports.length > 0) {
		const result = await openDialog(InvaliditiesReportDialog, {
			reports,
			canConfirm: true
		})
		if (result !== 'confirm') return
	}
	executePdfGeneration(orientation)
}
</script>

<div class="template-creation-container">
  <header class="header-container">
    <div class="header">
      <div class="template-title">
        <Button.Root
          variant="ghost"
          size="icon"
          aria-label="Back to overview"
          onclick={askForEmptyTitleConfirmation}
        >
          <ArrowLeft class="!size-6" />
        </Button.Root>
        <div class="title">
          {templateTitle}
        </div>
        <Button.Root
          variant="ghost"
          size="icon"
          class="size-8"
          aria-label="Edit title and description"
          onclick={(e: MouseEvent) => displayTitleAndDescription(e)}
        >
          <Pencil />
        </Button.Root>
      </div>
      <ActionMenu
        label={isGenerating ? "Generating..." : "Generate Document"}
        disabled={isGenerating}
        align="end"
        items={[
          { label: "Portrait PDF", onSelect: () => downloadTemplateContent("portrait") },
          { label: "Landscape PDF", onSelect: () => downloadTemplateContent("landscape") },
        ]}
      />
    </div>
  </header>

  {#if isMetadataVisible}
    <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
    <div
      class="template-metadata"
      use:clickOutside={closeTitleAndDescription}
      role="dialog"
      aria-label="Template title and description"
      tabindex="0"
      onkeydown={(e) => e.key === "Escape" && closeTitleAndDescription()}
      onclick={(e) => e.stopPropagation()}
    >
      <div class="flex flex-col gap-2">
        <Label.Root for="template-title-input">Title</Label.Root>
        <Input.Root id="template-title-input" bind:value={title} />
      </div>
      <div class="flex flex-col gap-2">
        <Label.Root for="template-description-input">Description</Label.Root>
        <Textarea.Root
          id="template-description-input"
          class="resize-none"
          rows={4}
          bind:value={description}
        />
      </div>
    </div>
  {/if}

  <main class="template-builder-container">
    {#if template}
      <TemplateBuilder {template} />
    {/if}
  </main>
</div>

<style lang="scss">
  main.template-builder-container {
    margin-top: 3rem;
    display: flex;
    justify-content: center;
  }

  .header-container {
    border-bottom: 1px solid rgba(128, 128, 128, 0.27);
    padding: 0.75rem 0.75rem 0.25rem 0.25rem;
  }
  .header {
    display: flex;
    width: 100%;
    justify-content: space-between;
    align-items: center;
  }
  .template-title {
    display: flex;
    align-items: center;
    gap: 0;
    & .title {
      margin-left: 0.5rem;
      color: black;
      max-width: 20rem;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
  .template-metadata {
    display: flex;
    flex-direction: column;
    width: 20%;
    max-width: 25%;
    gap: 1rem;
    position: absolute;
    z-index: 50;
    left: 2%;

    // card "like" styles
    border-radius: 0.5rem;
    padding: 1.5rem;
    background-color: white;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }
</style>
