<script lang="ts">
import { Button } from '@oscd-plugins/core-ui-svelte'
import { Editor } from '@tiptap/core'
import TextStyle from '@tiptap/extension-text-style'
import Underline from '@tiptap/extension-underline'
import StarterKit from '@tiptap/starter-kit'
import Bold from 'lucide-svelte/icons/bold'
import Braces from 'lucide-svelte/icons/braces'
import CircleHelp from 'lucide-svelte/icons/circle-help'
import Italic from 'lucide-svelte/icons/italic'
import List from 'lucide-svelte/icons/list'
import ListOrdered from 'lucide-svelte/icons/list-ordered'
import Pilcrow from 'lucide-svelte/icons/pilcrow'
import Redo2 from 'lucide-svelte/icons/redo-2'
import Undo2 from 'lucide-svelte/icons/undo-2'
import { onDestroy, onMount } from 'svelte'
import { openDialog } from '@/ui/components/dialog/open-dialog'
import PlaceholderHelpDialog from '@/ui/components/dialog/placeholder-help-dialog.svelte'
import Tooltip from '@/ui/components/tooltip/tooltip.svelte'
import { debounce } from '@/utils'

let element: Element | undefined = $state()
let editor: Editor | undefined = $state()
interface Props {
	content?: string
	onContentChange: (newContent: string) => void
}

let { content = $bindable(''), onContentChange }: Props = $props()

const ONE_SECOND_IN_MS = 1000
const debouncedContentChange = debounce(onContentChange, ONE_SECOND_IN_MS)

onMount(() => {
	editor = new Editor({
		element: element,
		extensions: [
			TextStyle,
			StarterKit.configure({
				heading: {
					levels: [1, 2, 3]
				}
			}),
			Underline
		],
		content: content,
		autofocus: true,
		onUpdate: ({ editor: newEditor }) => {
			debouncedContentChange(newEditor.getHTML())
		},
		onTransaction: ({ editor: newEditor }) => {
			// force re-render so `editor.isActive` works as expected
			editor = undefined
			editor = newEditor
			content = editor.getHTML()
		}
	})
})
onDestroy(() => {
	if (editor) {
		editor.destroy()
	}
})

$effect(() => {
	// This makes sure if the parent passes in something new it sets Tiptap to use that instead of what it was.
	if (content !== editor?.getHTML()) {
		editor?.commands.setContent(content)
	}
})

function insertPlaceholder() {
	const cursorPosition = editor!.state.selection.$anchor.pos
	editor!.commands.insertContent('{{ //default: }}')
	editor!
		.chain()
		.focus()
		.setTextSelection(cursorPosition + 13)
		.run()
}
</script>


{#snippet toolbarButton(
    label: string,
    Icon: typeof Bold,
    onclick: () => void,
    options: { isActive?: boolean; disabled?: boolean } = {}
)}
    <Tooltip text={label.replaceAll(' ', '\u00a0')}>
        <Button.Root
            variant={options.isActive ? 'secondary' : 'ghost'}
            size="icon"
            class="size-8"
            aria-label={label}
            aria-pressed={options.isActive}
            disabled={options.disabled}
            {onclick}
        >
            <Icon />
        </Button.Root>
    </Tooltip>
{/snippet}

{#if editor}
    <div class="control-group">
        <div class="text-controls">
            <div class="button-group" role="group" aria-label="Heading level">
                {#each [1, 2, 3] as const as level}
                    <Button.Root
                        variant={editor.isActive('heading', { level }) ? 'default' : 'outline'}
                        size="sm"
                        aria-pressed={editor.isActive('heading', { level })}
                        onclick={() => editor!.chain().focus().toggleHeading({ level }).run()}
                    >
                        H{level}
                    </Button.Root>
                {/each}
            </div>
            <div class="button-group" role="toolbar" aria-label="Text formatting">
                {@render toolbarButton('Bold', Bold, () => editor!.chain().focus().toggleBold().run(), {
                    isActive: editor.isActive('bold'),
                    disabled: !editor.can().chain().focus().toggleBold().run()
                })}
                {@render toolbarButton('Italic', Italic, () => editor!.chain().focus().toggleItalic().run(), {
                    isActive: editor.isActive('italic'),
                    disabled: !editor.can().chain().focus().toggleItalic().run()
                })}
                {@render toolbarButton('Paragraph', Pilcrow, () => editor!.chain().focus().setParagraph().run(), {
                    isActive: editor.isActive('paragraph')
                })}
                {@render toolbarButton('Bullet List', List, () => editor!.chain().focus().toggleBulletList().run(), {
                    isActive: editor.isActive('bulletList')
                })}
                {@render toolbarButton('Numbered List', ListOrdered, () => editor!.chain().focus().toggleOrderedList().run(), {
                    isActive: editor.isActive('orderedList')
                })}
                {@render toolbarButton('Insert Placeholder', Braces, insertPlaceholder)}
                {@render toolbarButton('Placeholder Help', CircleHelp, () => openDialog(PlaceholderHelpDialog))}
                {@render toolbarButton('Undo', Undo2, () => editor!.chain().focus().undo().run())}
                {@render toolbarButton('Redo', Redo2, () => editor!.chain().focus().redo().run())}
            </div>
        </div>
    </div>
{/if}
<div class="typing-area" bind:this={element}></div>

<style lang="scss">
    .text-controls {
        display: flex;
        align-items: center;
        gap: 0.25rem;
    }
    
    .button-group {
        display: flex;
        gap: 0.25rem;
    }

    /* Tailwind preflight resets typography; restore browser defaults for TipTap-rendered content. */
    .typing-area :global(:is(h1, h2, h3, h4, h5, h6, p, ul, ol, li, blockquote, pre, code, hr, strong, em, u, s)) {
        all: revert;
    }

    * :global(.tooltip-container) {
        display: flex;
    }

    .placeholder-controls {
        display: flex;
        align-items: center;
        gap: 0.25rem;
    }

    button.is-active {
        background-color: black;
        color: white;
    }
    :first-child {
        margin-top: 0;
    }
    /* List styles */
    ul, 
    ol {
        padding: 0 1rem;
        margin: 1.25rem 1rem 1.25rem 0.4rem;
        
        li p {
        margin-top: 0.25em;
        margin-bottom: 0.25em;
        }
    }
    /* Heading styles */
    h1, 
    h2, 
    h3, 
    h4, 
    h5, 
    h6 {
        line-height: 1.1;
        margin-top: 2.5rem;
        text-wrap: pretty;
    }
    h1, 
    h2 {
        margin-top: 3.5rem;
        margin-bottom: 1.5rem;
    }
    h1 { 
        font-size: 1.4rem; 
    }
    h2 { 
        font-size: 1.2rem; 
    }
    h3 { 
        font-size: 1.1rem; 
    }
    h4, 
    h5, 
    h6 { 
        font-size: 1rem; 
    }
    /* Code and preformatted text styles */
    code {
        background-color: var(--purple-light);
        border-radius: 0.4rem;
        color: var(--black);
        font-size: 0.85rem;
        padding: 0.25em 0.3em;
    }
    pre {
        background: var(--black);
        border-radius: 0.5rem;
        color: var(--white);
        font-family: 'JetBrainsMono', monospace;
        margin: 1.5rem 0;
        padding: 0.75rem 1rem;
        code {
        background: none;
        color: inherit;
        font-size: 0.8rem;
        padding: 0;
        }
    }
    blockquote {
        border-left: 3px solid var(--gray-3);
        margin: 1.5rem 0;
        padding-left: 1rem;
    }
    hr {
        border: none;
        border-top: 1px solid var(--gray-2);
        margin: 2rem 0;
    }

    .control-group {
        display: flex;
        flex-direction: column;
        place-items: start;
        gap: 0.5rem;
    }
</style>