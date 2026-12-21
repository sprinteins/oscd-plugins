import { XMLEditor } from '@openscd/oscd-editor'
import { render, screen } from '@testing-library/svelte'
import { describe, expect, it } from 'vitest'
import { duplicateTypesScd } from '@/testing/duplicate-types'
import Plugin from './plugin.svelte'

describe('GIVEN the Type Switcher plugin', () => {
	it('WHEN no document is provided THEN the view is not rendered', () => {
		const editor = new XMLEditor()
		render(Plugin, {
			doc: undefined as never,
			docName: '',
			editCount: 0,
			editor,
			locale: 'en',
			isCustomInstance: false
		})

		expect(screen.queryByText('Duplicates')).toBeNull()
	})

	it('WHEN the document is replaced THEN the replacement duplicates are rendered', async () => {
		const original = new DOMParser().parseFromString(
			duplicateTypesScd,
			'application/xml'
		)
		const replacement = new DOMParser().parseFromString(
			`
				<SCL xmlns="http://www.iec.ch/61850/2003/SCL">
					<DataTypeTemplates>
						<LNodeType id="ln-x" lnClass="XCBR">
							<DO name="Pos" type="do-x" />
						</LNodeType>
						<LNodeType id="ln-y" lnClass="XCBR">
							<DO name="Pos" type="do-x" />
						</LNodeType>
						<DOType id="do-x" cdc="SPS">
							<DA name="stVal" bType="BOOLEAN" fc="ST" />
						</DOType>
					</DataTypeTemplates>
				</SCL>
			`,
			'application/xml'
		)
		const { rerender } = render(Plugin, {
			doc: original,
			docName: 'original.scd',
			editCount: 0,
			editor: new XMLEditor(),
			locale: 'en',
			isCustomInstance: false
		})

		await screen.findByRole('button', { name: 'ln-a, ln-b' })
		await rerender({ doc: replacement })

		await screen.findByRole('button', { name: 'ln-x, ln-y' })
		expect(
			screen.queryByRole('button', { name: 'do-a, do-b, do-c' })
		).toBeNull()
	})
})
