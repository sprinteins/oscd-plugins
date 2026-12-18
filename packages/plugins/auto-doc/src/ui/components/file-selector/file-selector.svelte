<script lang="ts">
    interface Props {
        onchange: (file: File) => void
    }
    let { onchange }: Props = $props()

    export const accept = '.scd'
    export function open() {
        if (!input) throw new Error('File selector is not available')
        input.click()
    }

    let input = $state<HTMLInputElement>()

    function onChange(e: Event) {
        const fileInput = e.currentTarget as HTMLInputElement
        const files = fileInput.files
        const file = files ? files.item(0) : null

        if (!file) {
            throw new Error('No file selected')
        }

        onchange(file)

        fileInput.value = ''
    }
</script>

<input 
    bind:this={input}
    class="file-selector"
    type="file"
    accept={accept}
    onchange={onChange} />

<style>
    .file-selector {
        display: none;
    }
</style>
