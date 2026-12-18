<script lang="ts">
import { Checkbox, Input } from '@oscd-plugins/core-ui-svelte'
import { signalDndStore } from '@/stores/signal-dnd.store'
import type { SignalRow } from '@/stores/signallist.store.d'
import { debounce } from '@/utils'
import type { Label, LabelText } from './types.signal-list'

interface Props {
	//Props
	idx: number
	id: string
	label?: LabelText
	isSelected?: boolean
	primaryInput?: string
	secondaryInput?: string
	isInColumnsZone: boolean
	columnsLength: number
	update: (args: { key: keyof SignalRow; value: string | boolean }) => void
	reorder: (args: { draggedIndex: number; dropIndex: number }) => void
}

let {
	idx,
	id,
	label = {
		primaryInputLabel: { name: '', hasSuffix: false },
		secondaryInputLabel: { name: '', hasSuffix: false }
	},
	isSelected = $bindable(false),
	primaryInput = $bindable(''),
	secondaryInput = $bindable(''),
	isInColumnsZone,
	columnsLength,
	update,
	reorder
}: Props = $props()

const ONE_SECOND_IN_MS = 1000

const debounceUserInput = debounce(handleInputChange, ONE_SECOND_IN_MS)

function handleInputChange(key: keyof SignalRow, value: string | boolean) {
	if (key === 'primaryInput' && typeof value === 'string')
		primaryInput = value
	if (key === 'secondaryInput' && typeof value === 'string')
		secondaryInput = value
	update({ key, value })
}

function createSuffixForLabelIfNeeded(label: Label) {
	const { name, hasSuffix } = label
	return hasSuffix ? `Column ${idx + 1} "${name}"` : name
}

let isDraggedOver = $state(false)

function isDropAllowed(): boolean {
	const draggedIsInColumnsZone = signalDndStore.draggedIndex < columnsLength
	const targetIsInColumnsZone = idx < columnsLength

	return draggedIsInColumnsZone === targetIsInColumnsZone
}

const handleDragOver = (e: DragEvent) => {
	e.preventDefault()
	const isNext = idx === signalDndStore.draggedIndex
	const isPrevious = idx === signalDndStore.draggedIndex - 1
	if (isNext || isPrevious || !isDropAllowed()) {
		isDraggedOver = false
		return
	}

	isDraggedOver = true

	if (idx < signalDndStore.draggedIndex) {
		signalDndStore._dropIndex.set(idx + 1)
	} else {
		signalDndStore._dropIndex.set(idx)
	}
}

const handleDragLeave = (e: DragEvent) => {
	const relatedTarget = e.relatedTarget as HTMLElement
	if (
		e.currentTarget &&
		!(e.currentTarget as HTMLElement)?.contains?.(relatedTarget)
	) {
		isDraggedOver = false
	}
}

const dropIntoPosition = (e: DragEvent) => {
	e.preventDefault()
	isDraggedOver = false
	const { draggedIndex, dropIndex } = signalDndStore
	if (
		draggedIndex === -1 ||
		dropIndex === -1 ||
		draggedIndex === dropIndex ||
		!isDropAllowed()
	)
		return

	reorder({ draggedIndex, dropIndex })
	signalDndStore.handleDragEnd()
}

let isDragging = $derived(signalDndStore.draggedIndex === idx)
let isBlockedZone = $derived(
	signalDndStore.draggedIndex !== -1 &&
		signalDndStore.draggedIndex < columnsLength !== idx < columnsLength
)

function onDragEnd() {
	signalDndStore.handleDragEnd()
}
</script>
    
    
    <div>
        <div class="row-container"
                role="row"
                tabindex="0"
                aria-label="Draggable signal row"
                ondrop={dropIntoPosition}
                ondragover={handleDragOver}
                ondragleave={handleDragLeave}>
                <div class="signal-row"
                        data-row-id={id}
                        class:dragging={isDragging}
                        class:columns-zone={isInColumnsZone}
                        class:messages-zone={!isInColumnsZone}
                        class:blocked-zone={isBlockedZone}
                >
                                <div class="controls-container" style:cursor={isDragging ? 'grabbing' : 'grab'}>
                                        <div    
                                                draggable="true"
                                                role="button"
                                                tabindex="0"
                                                aria-label="Drag handle"
                                                ondragstart={(event) => {
                                                        const target = event.target as HTMLElement;
                                                        const row = target.closest('.signal-row');
                                                        if (!row) return;
                                                        event.dataTransfer?.setDragImage(row, 16, 36);
                                                        signalDndStore.handleDragStart(idx);
                                                        }}
                                                ondragend={() => onDragEnd()}
                                        >
                                                <svg viewBox="0 0 24 24" width="24" height="24" class="grip-dots">
                                                        <circle cx="6" cy="6" r="2"/>
                                                        <circle cx="12" cy="6" r="2"/>
                                                        <circle cx="6" cy="12" r="2"/>
                                                        <circle cx="12" cy="12" r="2"/>
                                                        <circle cx="6" cy="18" r="2"/>
                                                        <circle cx="12" cy="18" r="2"/>
                                                </svg>
                                        </div>
                                        <Checkbox.Root
                                            aria-label="Show column"
                                            bind:checked={isSelected}
                                            onCheckedChange={(checked) => debounceUserInput('isSelected', checked)}
                                        />
                                </div>
                                <label class="signal-input">
                                        <span>{createSuffixForLabelIfNeeded(label.primaryInputLabel)}</span>
                                        <Input.Root
                                                bind:value={primaryInput}
                                                oninput={(e: Event & { currentTarget: HTMLInputElement }) =>
                                                        debounceUserInput('primaryInput', e.currentTarget.value)}
                                                disabled={!isSelected}
                                        />
                                </label>
                                <label class="signal-input">
                                        <span>{createSuffixForLabelIfNeeded(label.secondaryInputLabel)}</span>
                                        <Input.Root
                                                bind:value={secondaryInput}
                                                oninput={(e: Event & { currentTarget: HTMLInputElement }) =>
                                                        debounceUserInput('secondaryInput', e.currentTarget.value)}
                                                disabled={!isSelected}
                                        />
                                </label>
                </div>
        
        <!-- svelte-ignore a11y_no_static_element_interactions -->
                <div
                        class="drop-zone"
                        class:active={isDraggedOver && 
                                     idx !== signalDndStore.draggedIndex &&
                                     isDropAllowed()}
                        ondrop={dropIntoPosition}
                ></div>
        </div>
    </div>
    
    
    <style lang="scss">
        .signal-row {
            display: grid;
            grid-template-columns: 100px repeat(2, 1fr);
            grid-gap: 1rem;
            align-items: center;
            padding: 0.5rem;
            border-radius: 4px;
            position: relative;

            &.dragging {
                border: 1px solid #ff0000;
                opacity: 0.5;
            }

            &.blocked-zone {
                background-color: #f5f5f5;
                opacity: 0.7;
                pointer-events: none;
            }

            & :global(input[disabled]){
                cursor: not-allowed;
            }
        }
    
        .drag-handle {
                cursor: grab;
                opacity: 0.3;
                transition: opacity 0.2s;
                display: flex;
                align-items: center;
                justify-content: center;
                width: 100%;
                
                &:active {
                        cursor: grabbing;
                }
        }
    
        .grip-dots {
                fill: currentColor;
        }
    
        .drop-zone {
                height: 0;
                margin: 0;
                opacity: 0;
                transition: all 0.2s ease;
                
                &.active {
                    height: 60px;
                    opacity: 1;
                    border: 2px dashed rgb(42, 161, 152);
                    background: rgba(42, 161, 152, 0.1);
                }
        }
    
        .signal-input {
            display: flex;
            flex-direction: column;
            gap: 0.25rem;
            font-size: 0.75rem;
            color: hsl(var(--muted-foreground));
        }

        .controls-container {
            display: flex;
            align-items: center;
            gap: 0.5rem;
        }
    </style>