<!--
  The mains safety note (#192, #197): on every household wiring Lesson, and on
  the datasheet of every mains part. With `kind="highVoltage"` (#284) it is
  the same note about the nixie tube's 170 V supply. A labelled note with a heading and a
  thick border, so it never relies on colour alone.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';

  interface Props {
    testid?: string;
    kind?: 'mains' | 'highVoltage';
  }
  let { testid = 'mains-safety', kind = 'mains' }: Props = $props();
  const title = $derived(
    kind === 'highVoltage' ? m['safety.highVoltage.title']() : m['safety.mains.title'](),
  );
  const body = $derived(
    kind === 'highVoltage' ? m['safety.highVoltage.body']() : m['safety.mains.body'](),
  );
  const uid = $props.id();
</script>

<aside class="safety" aria-labelledby="{uid}-title" data-testid={testid}>
  <p class="title" id="{uid}-title"><strong>{title}</strong></p>
  <p>{body}</p>
</aside>

<style>
  .safety {
    margin: var(--space-2) 0;
    padding: var(--space-2) var(--space-3);
    border: 2px solid var(--color-warning);
    border-left-width: 6px;
    border-radius: var(--radius-sm, 4px);
    background: var(--color-surface);
    color: var(--color-text);
  }

  p {
    margin: 0;
  }

  .title {
    margin-bottom: var(--space-1);
  }
</style>
