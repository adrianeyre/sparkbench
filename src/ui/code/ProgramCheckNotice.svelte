<!--
  "Run blocked" (#100): a microcontroller Board's program has a compile error,
  so the Run didn't start. Announced at once (role="alert"); the Board is
  selected, so its code editor shows the error on its line.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import type { ProgramCheck } from './program-check.svelte';

  interface Props {
    check: ProgramCheck;
  }

  let { check }: Props = $props();
</script>

{#if check.blocked}
  <!-- Inserted only while blocked: a new role="alert" is announced at once. -->
  <div class="messages" role="alert" data-testid="program-check">
    <p class="blocked">
      <span aria-hidden="true">✖</span>
      <span>{m['code.blocked']({ text: check.blocked.text })}</span>
      <button type="button" onclick={() => check.dismiss()}>{m['code.blocked.dismiss']()}</button>
    </p>
  </div>
{/if}

<style>
  .blocked {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
    margin: 0;
    padding: var(--space-2) var(--space-3);
    border-left: 4px solid var(--color-danger);
    background: var(--color-surface-2);
    font-size: var(--font-size-sm);
  }
</style>
