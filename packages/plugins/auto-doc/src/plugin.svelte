<svelte:options
  customElement={{
    props: {
      doc: { reflect: true, type: "Object" },
      docName: { reflect: true, type: "String" },
      editCount: { reflect: true, type: "Number" },
      locale: { reflect: true, type: "String" },
      pluginType: { reflect: true, type: "String" },
      isCustomInstance: { reflect: true, type: "Boolean" },
    },
  }}
/>

<script lang="ts">
// TYPES
import type { Plugin } from '@oscd-plugins/core-api/plugin/v1'
// CORE
import {
	DialogWorkaround,
	initPlugin,
	pluginGlobalStore
} from '@oscd-plugins/core-ui-svelte'
// PACKAGE
import jsonPackage from '../package.json'

import { docTemplatesStore } from './stores'

import ViewNavigator from './ui/components/views/view-navigator/view-navigator.svelte'

// props
const {
	doc,
	docName,
	editCount,
	editor,
	isCustomInstance
}: Plugin.CustomComponentsProps = $props()

let hasRunInit = $state(false)

$effect(() => {
	setTimeout(() => {
		docTemplatesStore.init()
		hasRunInit = true
	}, 0)
})
</script>

<main
  use:initPlugin={{
    getDoc: () => doc,
    getDocName: () => docName,
    getEditCount: () => editCount,
    getEditor: () => editor,
    getIsCustomInstance: () => isCustomInstance,
    getHost: () => $host() || window,
    theme: "legacy-oscd-instance",
    definition: {
      edition: "ed2Rev1",
    },
  }}
  data-plugin-name={jsonPackage.name}
  data-plugin-version={jsonPackage.version}
>
    <auto-doc class="auto-doc">
      {#if hasRunInit && pluginGlobalStore.xmlDocument}
        <ViewNavigator></ViewNavigator>
      {:else}
        <div class="file-missing">
          <p>No XML file loaded</p>
        </div>
      {/if}
    </auto-doc>
  <DialogWorkaround />
</main>

<style lang="scss">
	:global(main) {
    height: auto;
	}

   .auto-doc {
    min-height: var(--plugin-container-height);
    display: block;
    background-color: var(--mdc-theme-surface, hsl(var(--card)));
  }

  .file-missing {
    padding-top: 20px;
    p {
      text-align: center;
    }
  }

  .banner {
    align-items: center;
    justify-content: space-between;
    padding: 0.25rem 2rem;
    width: 100%;
    background-color: hsl(var(--destructive));
    color: white;
    position: fixed;
    top: var(--header-height);
    box-sizing: border-box;
    z-index: 1;
  }
</style>
