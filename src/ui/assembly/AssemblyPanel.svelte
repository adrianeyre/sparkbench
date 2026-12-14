<!--
  Assembly (#83): take the Bench's Circuit apart into a tray, put each
  Component back (checked by topology: any Holes that make the same
  connections) and solder each Pin. Everything here works from the keyboard:
  a tray button starts keyboard placement on the Bench (arrow keys, R to turn,
  Enter to place), or drag it with a pointer.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { editor } from '../editor.svelte';
  import { boardName, componentName } from '../labels';
  import { pinName } from '../pinText';
  import { definitions, trayComponents } from '../../model';
  import { assembly, type AssemblyFeedback } from './assembly.svelte';

  const items = $derived(assembly.items);
  const progress = $derived(assembly.progress);
  const tray = $derived(items.filter((i) => !i.placed));
  const placed = $derived(items.filter((i) => i.placed));
  const canStart = $derived(trayComponents(editor.circuit).length > 0);

  const nameOf = (id: string) => {
    const c =
      items.find((i) => i.original.id === id)?.original ??
      editor.circuit.components.find((x) => x.id === id);
    return c ? (c.label ?? componentName(c.definitionId)) : id;
  };
  const lifted = $derived(assembly.liftedShields);

  function message(f: AssemblyFeedback): string {
    const name = nameOf(f.componentId);
    switch (f.kind) {
      case 'placed':
        return m['assembly.feedback.placed']({ name });
      case 'reversed': {
        const c = items.find((i) => i.original.id === f.componentId)?.original;
        const [first = '', second = ''] =
          (c ? definitions.component(c.definitionId)?.pins : [])?.map((p) =>
            pinName(c!.definitionId, p.id),
          ) ?? [];
        return m['assembly.feedback.reversed']({ name, first, second });
      }
      case 'wrongPlace':
        return m['assembly.feedback.wrongPlace']({ name });
      case 'soldered': {
        const c = items.find((i) => i.original.id === f.componentId)?.original;
        return m['assembly.feedback.soldered']({
          name,
          pin: c ? pinName(c.definitionId, f.pinId) : f.pinId,
        });
      }
      case 'needsPlacing':
        return m['assembly.feedback.needsPlacing']({ name });
      case 'stacked':
        return m['assembly.feedback.stacked']({ board: name });
    }
  }

  function onPointerDown(event: PointerEvent, id: string) {
    if (event.button !== 0) return;
    event.preventDefault();
    assembly.place(id, 'pointer', event.pointerType);
  }

  function onKeydown(event: KeyboardEvent, id: string) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    assembly.place(id, 'keyboard');
  }
</script>

<section class="assembly" aria-labelledby="assembly-heading" data-testid="assembly-panel">
  <h2 id="assembly-heading">{m['assembly.title']()}</h2>
  {#if !assembly.active}
    <p class="muted">{m['assembly.intro']()}</p>
    <button
      type="button"
      data-testid="assembly-start"
      disabled={!canStart}
      onclick={() => assembly.start()}
    >
      {m['assembly.start']()}
    </button>
    {#if !canStart}
      <p class="muted">{m['assembly.nothing']()}</p>
    {/if}
  {:else if progress}
    <p class="progress" data-testid="assembly-progress" aria-live="polite">
      {m['assembly.progress']({
        placed: progress.placed,
        components: progress.components,
        soldered: progress.soldered,
        pins: progress.pins,
      })}
    </p>
    <p
      class="feedback"
      role="status"
      data-testid="assembly-feedback"
      data-kind={assembly.feedback?.kind}
    >
      {#if assembly.feedback}
        {#if assembly.feedback.kind === 'reversed' || assembly.feedback.kind === 'wrongPlace'}
          <span aria-hidden="true">✗</span>
        {:else}
          <span aria-hidden="true">✓</span>
        {/if}
        {message(assembly.feedback)}
      {/if}
    </p>

    {#if progress.complete}
      <div class="complete" data-testid="assembly-complete">
        <h3>{m['assembly.complete']()}</h3>
        <p>{m['assembly.completeBody']()}</p>
      </div>
    {/if}

    {#if lifted.length > 0}
      <!-- A Shield goes back on after its board (#267). -->
      <ul class="tray">
        {#each lifted as shield (shield.boardId)}
          <li>
            <button
              type="button"
              class="part"
              data-testid="assembly-restack"
              data-board={shield.boardId}
              onclick={() => assembly.restack(shield.boardId)}
            >
              {m['assembly.restack']({
                shield: boardName(shield.kind),
                board: nameOf(shield.onto),
              })}
            </button>
          </li>
        {/each}
      </ul>
    {/if}

    {#if tray.length > 0}
      <h3>{m['assembly.tray']()}</h3>
      <p class="muted">{m['assembly.trayHelp']()}</p>
      <ul class="tray">
        {#each tray as item (item.original.id)}
          <li>
            <button
              type="button"
              class="part"
              data-testid="assembly-tray-item"
              data-component={item.original.id}
              aria-pressed={assembly.placing === item.original.id}
              onpointerdown={(e) => onPointerDown(e, item.original.id)}
              onkeydown={(e) => onKeydown(e, item.original.id)}
            >
              {m['assembly.place']({ name: nameOf(item.original.id) })}
            </button>
          </li>
        {/each}
      </ul>
    {/if}

    {#if placed.length > 0}
      <h3>{m['assembly.solderHeading']()}</h3>
      <ul class="placed">
        {#each placed as item (item.original.id)}
          <li data-component={item.original.id}>
            <span class="name">{nameOf(item.original.id)}</span>
            <span class="pins">
              {#each item.pins as p (p.id)}
                <button
                  type="button"
                  data-testid="assembly-solder"
                  data-component={item.original.id}
                  data-pin={p.id}
                  disabled={p.soldered}
                  onclick={() => assembly.solder(item.original.id, p.id)}
                >
                  {#if p.soldered}
                    <span aria-hidden="true">●</span>
                    {m['assembly.soldered']({ pin: pinName(item.original.definitionId, p.id) })}
                  {:else}
                    {m['assembly.solder']({ pin: pinName(item.original.definitionId, p.id) })}
                  {/if}
                </button>
              {/each}
            </span>
          </li>
        {/each}
      </ul>
    {/if}

    <button
      type="button"
      class="leave"
      data-testid="assembly-leave"
      onclick={() => assembly.leave()}
    >
      {m['assembly.leave']()}
    </button>
  {/if}
</section>

<style>
  .assembly {
    display: grid;
    gap: var(--space-2);
    padding-bottom: var(--space-4);
    font-size: var(--font-size-sm);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-lg);
  }

  h3 {
    margin: var(--space-2) 0 0;
    font-size: var(--font-size-md);
  }

  p {
    margin: 0;
  }

  .muted {
    color: var(--color-text-muted);
  }

  .progress {
    font-weight: 600;
  }

  .feedback {
    min-height: 1.4em;
  }

  .feedback[data-kind='reversed'],
  .feedback[data-kind='wrongPlace'] {
    padding: var(--space-1) var(--space-2);
    border-left: 4px solid var(--color-danger);
    background: var(--color-surface-2);
  }

  .complete {
    padding: var(--space-2) var(--space-3);
    border-left: 4px solid var(--color-success);
    background: var(--color-surface-2);
  }

  ul {
    display: grid;
    gap: var(--space-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .placed li {
    display: grid;
    gap: var(--space-1);
  }

  .name {
    font-weight: 600;
  }

  .pins {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }

  button {
    justify-self: start;
  }

  .part {
    touch-action: none;
  }
</style>
