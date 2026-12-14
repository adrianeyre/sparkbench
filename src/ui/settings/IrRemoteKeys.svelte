<!--
  An IR remote's keys (#234): the keyboard and screen-reader way to press
  them, as a press on a key of the remote on the Bench is (ADR-0024). Holding
  a key holds it in the Run (its message, then repeat codes); letting go lets
  it go. Each key's shortcut is in its tooltip (ADR-0049) and works while the
  remote is selected, unless typing in a field.
-->
<script lang="ts">
  import { IR_REMOTE_KEYS, irRemoteKeyFor } from '../../model/definitions/ir';
  import { m } from '../../paraglide/messages.js';

  interface Props {
    /** The key held now (its index), or −1. */
    held: number;
    /** Holds a key (its index), or lets go (−1). */
    set: (index: number) => void;
    /** A Run is going: without one, nothing hears the keys. */
    running: boolean;
    /** Unique on the page, for the hint's id. */
    id: string;
  }
  let { held, set, running, id }: Props = $props();

  /** Each key's name: digits are themselves. */
  const NAMES: Readonly<Record<string, () => string>> = {
    power: m['irRemote.key.power'],
    mode: m['irRemote.key.mode'],
    mute: m['irRemote.key.mute'],
    volumeDown: m['irRemote.key.volumeDown'],
    up: m['irRemote.key.up'],
    volumeUp: m['irRemote.key.volumeUp'],
    left: m['irRemote.key.left'],
    ok: m['irRemote.key.ok'],
    right: m['irRemote.key.right'],
    down: m['irRemote.key.down'],
    back: m['irRemote.key.back'],
  };
  /** What each key shows: a symbol, which its name says in words. */
  const FACES: Readonly<Record<string, string>> = {
    power: '⏻',
    mode: 'M',
    mute: '×',
    volumeDown: '−',
    up: '▲',
    volumeUp: '+',
    left: '◀',
    ok: 'OK',
    right: '▶',
    down: '▼',
    back: '↩',
  };
  const nameOf = (id: string) => NAMES[id]?.() ?? id.replace('digit', '');
  const faceOf = (id: string) => FACES[id] ?? id.replace('digit', '');
  const tooltip = (id: string, shortcut: string) =>
    m['irRemote.keyTooltip']({ key: nameOf(id), shortcut });

  /** Which input holds the key: a pointer, the keyboard on a key, or a shortcut. */
  let holder = $state<'pointer' | 'key' | 'shortcut' | null>(null);

  function press(index: number, by: 'pointer' | 'key' | 'shortcut') {
    holder = by;
    set(index);
  }

  function release(by: 'pointer' | 'key' | 'shortcut') {
    if (holder !== by) return;
    holder = null;
    set(-1);
  }

  function keyOnButton(event: KeyboardEvent, index: number, down: boolean) {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    if (event.repeat) return;
    if (down) press(index, 'key');
    else release('key');
  }

  /** Typing in a field (the code editor, a Setting) never presses a key. */
  function typing(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) return false;
    return (
      target.isContentEditable ||
      target.closest('input, textarea, select, [contenteditable], .cm-editor') !== null
    );
  }

  function shortcut(event: KeyboardEvent, down: boolean) {
    if (event.ctrlKey || event.metaKey || event.altKey || typing(event.target)) return;
    const index = irRemoteKeyFor(event.key);
    if (index < 0) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.repeat) return;
    if (down) press(index, 'shortcut');
    else if (held === index) release('shortcut');
  }

  $effect(() => {
    // Let go of a held key if the panel closes or shows another Component.
    return () => {
      if (holder !== null) set(-1);
      holder = null;
    };
  });
</script>

<svelte:window
  onkeydowncapture={(e) => shortcut(e, true)}
  onkeyupcapture={(e) => shortcut(e, false)}
  onblur={() => release(holder ?? 'pointer')}
/>

<fieldset class="remote" data-testid="ir-remote-keys">
  <legend>{m['stimulus.irKeys']()}</legend>
  <p class="hint" id="{id}-hint">
    {running ? m['irRemote.hint']() : m['irRemote.idle']()}
  </p>
  <div class="keys">
    {#each IR_REMOTE_KEYS as key, index (key.id)}
      <button
        type="button"
        class="key"
        class:power={key.id === 'power'}
        aria-label={nameOf(key.id)}
        aria-pressed={held === index}
        aria-keyshortcuts={key.shortcut}
        aria-describedby="{id}-hint"
        data-tooltip={tooltip(key.id, key.shortcut)}
        data-testid="ir-key-{key.id}"
        data-key={key.id}
        onpointerdown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          press(index, 'pointer');
        }}
        onpointerup={() => release('pointer')}
        onpointercancel={() => release('pointer')}
        onlostpointercapture={() => release('pointer')}
        onkeydown={(e) => keyOnButton(e, index, true)}
        onkeyup={(e) => keyOnButton(e, index, false)}
        onblur={() => release('key')}
        onclick={(e) => e.preventDefault()}
      >
        <span aria-hidden="true">{faceOf(key.id)}</span>
      </button>
    {/each}
  </div>
</fieldset>

<style>
  .remote {
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    padding: var(--space-2);
    margin-bottom: var(--space-3);
    min-width: 0;
  }

  legend {
    font-weight: 600;
    padding: 0 var(--space-1);
    font-size: var(--font-size-sm);
  }

  .hint {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }

  .keys {
    display: grid;
    grid-template-columns: repeat(3, minmax(44px, 1fr));
    gap: var(--space-1);
    max-width: 16rem;
  }

  .key {
    min-width: 44px;
    min-height: 44px;
    border: 2px solid var(--color-border);
    border-radius: var(--radius-sm);
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    user-select: none;
    touch-action: none;
  }

  .key.power {
    border-color: var(--color-danger);
  }

  .key[aria-pressed='true'] {
    border-color: var(--color-accent);
    border-style: inset;
  }

  .key:focus-visible {
    outline: 3px solid var(--color-focus);
    outline-offset: 2px;
  }
</style>
