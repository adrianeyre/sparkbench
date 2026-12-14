<!--
  Offline indicator (#108): text and an icon, not colour alone. A polite live
  region, so going offline (and back) is announced.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { pwa } from './pwa.svelte';
</script>

<p class="network" role="status" data-testid="network-status">
  {#if !pwa.online}
    <span class="offline"><span aria-hidden="true">⊘</span> {m['pwa.offline']()}</span>
  {/if}
</p>

<style>
  .network {
    margin: 0;
  }

  .network:empty {
    display: none;
  }

  .offline {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    padding: 0 var(--space-2);
    border: 1px dashed var(--color-text-muted);
    border-radius: var(--radius-sm);
    font-weight: 600;
  }
</style>
