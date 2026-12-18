import { dialogStore } from '@oscd-plugins/core-ui-svelte'
import type { Component, ComponentProps } from 'svelte'

export type DialogResult = 'confirm' | 'cancel'

/**
 * Mounts a dialog body into the shared `DialogWorkaround` and resolves with
 * the value the body passes to `closeDialog`, or `'cancel'` on Escape.
 */
// biome-ignore lint/suspicious/noExplicitAny: the dialog body can have any props
export async function openDialog<GenericComponent extends Component<any>>(
	innerComponent: GenericComponent,
	innerComponentProps?: ComponentProps<GenericComponent>
): Promise<DialogResult> {
	const dialog = dialogStore.dialogRef
	const target = dialogStore.innerComponentTargetRef
	if (!dialog || !target) {
		throw new Error('Auto Doc dialog is not available')
	}

	dialogStore.mountInnerComponent({ innerComponent, innerComponentProps })
	const heading = target.querySelector<HTMLHeadingElement>('h2[id]')
	if (!heading) {
		await dialogStore.unmountInnerComponent()
		throw new Error('Auto Doc dialog is missing a labelled heading')
	}
	dialog.setAttribute('aria-labelledby', heading.id)

	let closing = false
	const handleKeydown = async (event: KeyboardEvent) => {
		if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return
		event.preventDefault()
		if (closing) return
		closing = true
		await dialogStore.closeDialog('cancel')
	}
	dialog.addEventListener('keydown', handleKeydown)
	try {
		const result = await dialogStore.openDialog()
		return result === 'confirm' ? 'confirm' : 'cancel'
	} finally {
		dialog.removeEventListener('keydown', handleKeydown)
	}
}

export function closeDialog(result: DialogResult) {
	return dialogStore.closeDialog(result)
}
