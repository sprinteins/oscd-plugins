import type { Component } from 'svelte'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { openDialog } from './open-dialog'

const dialogStore = vi.hoisted(() => ({
	dialogRef: undefined as HTMLDialogElement | undefined,
	innerComponentTargetRef: undefined as HTMLElement | undefined,
	mountInnerComponent: vi.fn(),
	unmountInnerComponent: vi.fn(),
	openDialog: vi.fn(),
	closeDialog: vi.fn()
}))

vi.mock('@oscd-plugins/core-ui-svelte', () => ({ dialogStore }))

const component: Component = () => ({})

describe('GIVEN the shared dialog is available', () => {
	beforeEach(() => {
		dialogStore.dialogRef = document.createElement('dialog')
		dialogStore.innerComponentTargetRef = document.createElement('div')
		dialogStore.mountInnerComponent.mockImplementation(() => {
			const heading = document.createElement('h2')
			heading.id = 'dialog-title'
			dialogStore.innerComponentTargetRef?.appendChild(heading)
		})
		dialogStore.openDialog.mockResolvedValue('confirm')
		dialogStore.unmountInnerComponent.mockResolvedValue(undefined)
	})

	afterEach(() => {
		vi.resetAllMocks()
		vi.restoreAllMocks()
	})

	it('WHEN opening a dialog THEN its heading labels the native dialog', async () => {
		expect(await openDialog(component)).toBe('confirm')
		expect(dialogStore.dialogRef?.getAttribute('aria-labelledby')).toBe(
			'dialog-title'
		)
	})

	it('WHEN its heading is missing THEN opening fails and the body is unmounted', async () => {
		dialogStore.mountInnerComponent.mockImplementation(() => {})

		await expect(openDialog(component)).rejects.toThrow(
			'Auto Doc dialog is missing a labelled heading'
		)
		expect(dialogStore.unmountInnerComponent).toHaveBeenCalledOnce()
		expect(dialogStore.openDialog).not.toHaveBeenCalled()
	})

	it('WHEN the host prevents Escape after it bubbles THEN the dialog resolves as cancelled', async () => {
		const dialog = dialogStore.dialogRef!
		const target = dialogStore.innerComponentTargetRef!
		dialog.appendChild(target)
		document.body.appendChild(dialog)
		let resolveDialog: (value: string) => void = () => {}
		dialogStore.openDialog.mockImplementation(
			() =>
				new Promise<string>((resolve) => {
					resolveDialog = resolve
				})
		)
		dialogStore.closeDialog.mockImplementation(async (result: string) => {
			resolveDialog(result)
		})
		const hostHandler = (event: KeyboardEvent) => event.preventDefault()
		window.addEventListener('keydown', hostHandler)
		try {
			const result = openDialog(component)
			target.dispatchEvent(
				new KeyboardEvent('keydown', {
					key: 'Escape',
					bubbles: true,
					cancelable: true
				})
			)
			expect(dialogStore.closeDialog).toHaveBeenCalledWith('cancel')
			await expect(result).resolves.toBe('cancel')
			target.dispatchEvent(
				new KeyboardEvent('keydown', {
					key: 'Escape',
					bubbles: true,
					cancelable: true
				})
			)
			expect(dialogStore.closeDialog).toHaveBeenCalledOnce()
		} finally {
			window.removeEventListener('keydown', hostHandler)
			dialog.remove()
		}
	})

	it('WHEN a dialog child handles Escape THEN the dialog remains open', async () => {
		const dialog = dialogStore.dialogRef!
		const target = dialogStore.innerComponentTargetRef!
		dialog.appendChild(target)
		target.addEventListener('keydown', (event) => event.preventDefault())
		let resolveDialog: (value: string) => void = () => {}
		dialogStore.openDialog.mockImplementation(
			() =>
				new Promise<string>((resolve) => {
					resolveDialog = resolve
				})
		)
		const result = openDialog(component)
		target.dispatchEvent(
			new KeyboardEvent('keydown', {
				key: 'Escape',
				bubbles: true,
				cancelable: true
			})
		)
		expect(dialogStore.closeDialog).not.toHaveBeenCalled()
		resolveDialog('confirm')
		await expect(result).resolves.toBe('confirm')
	})
})
