<script lang="ts">
import { Button } from '@oscd-plugins/core-ui-svelte'
import { closeDialog } from './open-dialog'
</script>

<section class="help-dialog" aria-labelledby="ied-pattern-help-dialog-title" aria-describedby="ied-pattern-help-dialog-content">
    <h2 id="ied-pattern-help-dialog-title" class="mb-4 text-lg font-semibold">IED Pattern Help</h2>
    <div id="ied-pattern-help-dialog-content" class="text-sm">
        Filter IEDs using patterns or XPath expressions. Leave empty to match
        all IEDs.<br /><br />

        <strong>Simple Patterns:</strong>
        <ul>
            <li>
                <code>*</code> or empty: Match all IEDs
            </li>
            <li>
                <code>*PROT*</code>: Match IEDs containing "PROT"
            </li>
            <li>
                <code>NWHEI_C1_Q01_MU1</code>: Exact match for IED named
                "NWHEI_C1_Q01_MU1"
            </li>
        </ul>

        <br />
        <strong>XPath Syntax:</strong>
        <ul>
            <li>
                <code>//default:IED[@name='IED1']</code>: Exact match
            </li>
            <li>
                <code>//default:IED[contains(@name,'BAY')]</code>: Contains
                "BAY"
            </li>
            <li>
                <code>//default:IED[starts-with(@name,'CTRL')]</code>: Starts
                with "CTRL"
            </li>
        </ul>

        <br />
        <strong>Examples:</strong>
        <ul>
            <li>
                All protection IEDs: <br />
                <code>*PROT*</code> or
                <code>//default:IED[contains(@name,'PROT')]</code>
            </li>
            <li>
                All merging units: <br />
                <code>*MU*</code> or
                <code>//default:IED[contains(@name,'MU')]</code>
            </li>
            <li>
                Specific bay controller: <br />
                <code>CTRL_BAY1</code>
            </li>
        </ul>
    </div>
    <div class="mt-4 flex justify-end">
        <Button.Root onclick={() => closeDialog('confirm')}>Got it</Button.Root>
    </div>
</section>

<style>
    code {
        background: #f2ebde;
        color: #515f7a;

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

    strong {
        color: #333;
    }
</style>
