import { beforeEach, describe, expect, it } from 'vitest'
import { MOVE_BLOCK_DIRECTION } from '@/constants'
import {
	areTableDimensionsValid,
	createTableData,
	getBlockMove
} from './template-blocks.headless'

describe('GIVEN the existing two-row table form', () => {
	it.each([
		{ rows: 2, columns: 1, expected: true },
		{ rows: 2, columns: 4, expected: true },
		{ rows: 2, columns: 8, expected: true },
		{ rows: 2, columns: 1.5, expected: true },
		{ rows: 1, columns: 4, expected: false },
		{ rows: 3, columns: 4, expected: false },
		{ rows: 2, columns: 0, expected: false },
		{ rows: 2, columns: -1, expected: false },
		{ rows: 2, columns: 9, expected: false },
		{ rows: Number.NaN, columns: 4, expected: false },
		{ rows: 2, columns: Number.NaN, expected: false }
	])('WHEN validating $rows rows and $columns columns THEN acceptance is $expected', ({
		rows,
		columns,
		expected
	}) => {
		expect(areTableDimensionsValid(rows, columns)).toBe(expected)
	})
})

it('GIVEN a new two-row three-column table WHEN editing one cell THEN the column-major PDF content and other columns are preserved', () => {
	const data = createTableData(2, 3)
	data[1][0] = 'IED'
	data[1][1] = 'Relay A'

	expect(JSON.stringify(data)).toBe('[["",""],["IED","Relay A"],["",""]]')
})

describe('GIVEN a template containing text, table and image blocks', () => {
	let template: Element

	beforeEach(() => {
		template = new DOMParser().parseFromString(
			`<DocumentTemplate id="template">
				<Block id="text" type="text">Heading</Block>
				<Block id="table" type="table">[["IED","Relay A"]]</Block>
				<Block id="image" type="image">image-content</Block>
			</DocumentTemplate>`,
			'text/xml'
		).documentElement
	})

	it.each([
		{
			id: 'table',
			direction: MOVE_BLOCK_DIRECTION.UP,
			expectedOrder: ['table', 'text', 'image']
		},
		{
			id: 'text',
			direction: MOVE_BLOCK_DIRECTION.DOWN,
			expectedOrder: ['table', 'text', 'image']
		},
		{
			id: 'table',
			direction: MOVE_BLOCK_DIRECTION.DOWN,
			expectedOrder: ['text', 'image', 'table']
		}
	])('WHEN moving $id in direction $direction THEN the resulting order is $expectedOrder without losing content', ({
		id,
		direction,
		expectedOrder
	}) => {
		const move = getBlockMove(template, id, direction)
		expect(move).not.toBeNull()
		const block = template.querySelector(`Block[id="${id}"]`)
		if (!move || !block) throw new Error('Expected an available block move')

		// Apply the same insert-before contract as an OpenSCD move edit.
		template.insertBefore(block, move.reference)

		expect(
			Array.from(template.querySelectorAll('Block'), (element) =>
				element.getAttribute('id')
			)
		).toEqual(expectedOrder)
		expect(template.querySelector('Block[id="text"]')?.textContent).toBe(
			'Heading'
		)
		expect(template.querySelector('Block[id="table"]')?.textContent).toBe(
			'[["IED","Relay A"]]'
		)
		expect(template.querySelector('Block[id="image"]')?.textContent).toBe(
			'image-content'
		)
	})

	it.each([
		{ id: 'text', direction: MOVE_BLOCK_DIRECTION.UP },
		{ id: 'image', direction: MOVE_BLOCK_DIRECTION.DOWN },
		{ id: 'missing', direction: MOVE_BLOCK_DIRECTION.UP }
	])('WHEN moving $id beyond an available position in direction $direction THEN no edit is requested', ({
		id,
		direction
	}) => {
		expect(getBlockMove(template, id, direction)).toBeNull()
	})
})

it('GIVEN a template with one block WHEN moving in either direction THEN no edit is requested', () => {
	const template = new DOMParser().parseFromString(
		'<DocumentTemplate><Block id="only" type="text">Text</Block></DocumentTemplate>',
		'text/xml'
	).documentElement

	expect(getBlockMove(template, 'only', MOVE_BLOCK_DIRECTION.UP)).toBeNull()
	expect(getBlockMove(template, 'only', MOVE_BLOCK_DIRECTION.DOWN)).toBeNull()
})
