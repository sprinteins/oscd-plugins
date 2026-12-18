import { MOVE_BLOCK_DIRECTION } from '@/constants'

export const TABLE_DIMENSIONS = {
	minRows: 2,
	maxRows: 2,
	minColumns: 1,
	maxColumns: 8
}

export function areTableDimensionsValid(
	rows: number,
	columns: number
): boolean {
	return Boolean(
		Number(rows) &&
			Number(columns) &&
			rows >= TABLE_DIMENSIONS.minRows &&
			rows <= TABLE_DIMENSIONS.maxRows &&
			columns >= TABLE_DIMENSIONS.minColumns &&
			columns <= TABLE_DIMENSIONS.maxColumns
	)
}

export function createTableData(rows: number, columns: number): string[][] {
	const data: string[][] = []

	for (let column = 0; column < columns; column++) {
		data[column] = []
		for (let row = 0; row < rows; row++) {
			data[column][row] = ''
		}
	}

	return data
}

export function getBlockMove(
	template: Element,
	elementId: string,
	direction: number
): { reference: Element | null } | null {
	const blocks = Array.from(template.querySelectorAll('Block'))
	const index = blocks.findIndex(
		(block) => block.getAttribute('id') === elementId
	)
	if (index === -1) return null

	const isFirst = index === 0
	const isLast = index === blocks.length - 1
	if (
		(isFirst && direction === MOVE_BLOCK_DIRECTION.UP) ||
		(isLast && direction === MOVE_BLOCK_DIRECTION.DOWN)
	) {
		return null
	}

	// OpenSCD inserts before the reference, so moving down skips the next block.
	return { reference: blocks[index + direction] ?? null }
}
