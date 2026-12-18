<script lang="ts">
import { Button } from '@oscd-plugins/core-ui-svelte'
import { closeDialog } from './open-dialog'
</script>

<section class="help-dialog" aria-labelledby="placeholder-help-dialog-title" aria-describedby="placeholder-help-dialog-content">
    <h2 id="placeholder-help-dialog-title" class="mb-4 text-lg font-semibold">XPath Help</h2>
    <div id="placeholder-help-dialog-content" class="text-sm">
        Placeholders are created by placing XPath expressions within two curly braces:<br><br>
        <code>
            //default:Name[index]/@attribute
        </code>

        <ul>
            <li>
                <code>//default</code>: Namespace, leave it as is for default
            </li>
            <li>
                <code>Name</code>: Name of the element, like Substation, LNode, Function, Bay, etc.
            </li>
            <li>
                <code>index</code>(optional): Which element to select
            </li>
            <li>
                <code>attribute</code>: Select all elements with that attribute
            </li>
        </ul>

        <br>
        Examples:
        <ul>
            <li>
                Get the names of all Substations: <br>
                <code>//default:Substation/@name</code>
            </li> 
            <li>
                Get the name of the first Bay: <br>
                <code>//default:Bay[1]/@name</code>
            </li>
            <li>
                Get all LNodes that have a specific <code>iedName</code>:<br>
                <code>//default:LNode[@iedName="NWHEI_C1_Q01_MU1"]</code>
            </li>
        </ul>
    </div>
    <div class="mt-4 flex justify-end">
        <Button.Root onclick={() => closeDialog('confirm')}>Got it</Button.Root>
    </div>
</section>

<style>
    code {
        background: #F2EBDE;
        color: #515F7A;

        font-size: 14px;

        padding: 4px;
        border-radius: 4px;
    }

    ul {
        list-style: disc;
        margin: 0.5rem 0;
        padding-left: 1.25rem;
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
    }
</style>
