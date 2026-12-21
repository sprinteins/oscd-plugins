<script lang="ts">
import { Checkbox, Label } from '@oscd-plugins/core-ui-svelte'
import Plus from 'lucide-svelte/icons/plus'
import { onMount, untrack } from 'svelte'
import { run } from 'svelte/legacy'
import { pdfGenerator } from '@/pdf'
import { docTemplatesStore } from '@/stores'
import ActionMenu from '@/ui/components/action-menu/action-menu.svelte'
import Table from '@/ui/components/data-table/data-table.svelte'
import InvaliditiesReportDialog from '@/ui/components/dialog/invalidities-report-dialog.svelte'
import { openDialog } from '@/ui/components/dialog/open-dialog'
import FileSelector from '@/ui/components/file-selector/file-selector.svelte'
import { queryAutoDocElement } from '@/utils'
import { type NavigateProps, View } from '../view-navigator/view'
import type { Template } from './types.template-overview'

let { navigate }: NavigateProps = $props()

let fileSelector: FileSelector
let isMasterTemplate = $state(docTemplatesStore.getMasterTemplateFlag())
let allTemplates: Element[] = $state([])
const emptyTitleOrDescription = 'N/A'

onMount(() => {
	fetchTemplates()
})

function fetchTemplates() {
	allTemplates = docTemplatesStore.getAllDocumentTemplates()
}

function navigateToCreateTemplate() {
	navigate({ view: View.Create, templateId: null })
}

async function onImportTemplate(file: File) {
	const fileAsString = await file.text()
	const templateDoc = new DOMParser().parseFromString(
		fileAsString,
		'text/xml'
	)

	const autoDocElement = queryAutoDocElement(templateDoc)

	if (autoDocElement === null) {
		return
	}

	const documentTemplates = Array.from(
		autoDocElement.querySelectorAll('DocumentTemplate')
	)

	docTemplatesStore.importDocumentTemplates(documentTemplates)

	// TODO: the ui should update itself after any doc change
	allTemplates = docTemplatesStore.getAllDocumentTemplates()
}

function mapElementToTableRow(template: Element): Template {
	const templateDate: string = template.getAttribute('date') as string

	return {
		id: template.getAttribute('id') ?? 'No id',
		name: template.getAttribute('title') ?? emptyTitleOrDescription,
		description:
			template.getAttribute('description') ?? emptyTitleOrDescription,
		lastEdited: new Date(templateDate)
	}
}

function deleteTemplate(templateId: string) {
	docTemplatesStore.deleteDocumentTemplate(templateId)
	allTemplates = allTemplates.filter(
		(template) => template.getAttribute('id') !== templateId
	)
}

async function downloadTemplateContent(templateId: string) {
	const reports = pdfGenerator.validateTemplate(templateId)
	if (reports.length > 0) {
		const result = await openDialog(InvaliditiesReportDialog, {
			reports,
			canConfirm: true
		})
		if (result !== 'confirm') return
	}
	await pdfGenerator.downloadAsPdf(templateId, 'portrait')
}

function navigateToEditTemplate(templateId: string) {
	navigate({
		view: View.Edit,
		templateId
	})
}

function duplicateTemplate(templateId: string) {
	docTemplatesStore.duplicateDocumentTemplate(templateId)

	fetchTemplates()
}

function openFileSelectorIfNotMasterTemplate() {
	if (isMasterTemplate) {
		console.error('No import allowed for master templates')
		return
	}
	fileSelector.open()
}

let templatesConvertedToTableRow = $derived(
	allTemplates
		.map(mapElementToTableRow)
		.sort((a, b) => b.lastEdited.getTime() - a.lastEdited.getTime())
)
$effect(() => {
	const isMaster = isMasterTemplate
	// Dispatching reads plugin-global state; tracking it re-dispatches on every edit.
	untrack(() => docTemplatesStore.setMasterTemplateFlag(isMaster))
})
let importToolTipText = $derived(
	isMasterTemplate ? 'No import allowed for master templates' : ''
)
</script>

<div class="template-overview">
  <header class="template-controls">
    <ActionMenu
      label="Add template"
      icon={Plus}
      items={[
        { label: "New", onSelect: navigateToCreateTemplate },
        {
          label: "Import from",
          onSelect: openFileSelectorIfNotMasterTemplate,
          disabled: isMasterTemplate,
          title: importToolTipText,
        },
      ]}
    />
    <FileSelector bind:this={fileSelector} onchange={onImportTemplate} />
    <div class="flex items-center gap-2">
      <Checkbox.Root id="master-template-checkbox" bind:checked={isMasterTemplate} />
      <Label.Root for="master-template-checkbox">Master Template</Label.Root>
    </div>
  </header>
  <main>
    <Table
      allTemplates={templatesConvertedToTableRow}
      {deleteTemplate}
      downloadTemplate={downloadTemplateContent}
      editTemplate={navigateToEditTemplate}
      {duplicateTemplate}
    />
  </main>
</div>

<style lang="scss">
  .template-overview {
    padding: 2rem;
  }
  .template-controls {
    margin: 0 0 1rem 1rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
</style>
