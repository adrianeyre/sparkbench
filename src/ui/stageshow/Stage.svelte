<!--
  A Stageshow stage (Svelte port of Benji Taylor's Stageshow kit, MIT; see
  ./LICENSE.md): a faux product illustration designed at a fixed size and
  scaled to fit its slot, with a `compact` second design for the phone column.

  It plays its script only while it is on screen and the page is visible, and
  shows its `poster` frame instead when motion is reduced (the Settings choice
  or the operating system's). To assistive technology it is one image with a
  text alternative; nothing inside it is focusable.
-->
<script lang="ts" generics="S extends object">
  import type { Snippet } from 'svelte';
  import { preferences } from '../settings/preferences.svelte';
  import { Aborted, createAct, type Act, type Layout, type Point } from './act';
  import Cursor from './Cursor.svelte';
  import './stageshow.css';

  interface Props {
    /** The wide design's size, in stage pixels. */
    width: number;
    height: number;
    /** The phone column's design, used when the slot is narrower than `below`. */
    compact?: { below: number; width: number; height: number };
    initial: S;
    /** The frame shown with reduced motion (and before the script starts): the story on its own. */
    poster: S;
    script?: (a: Act<S>) => Promise<void>;
    /** Where the cursor rests, per layout. Omit for a cursorless story. */
    rest?: Record<Layout, Point>;
    /** The text alternative: what the illustration shows. */
    label: string;
    class?: string;
    children: Snippet<[S, Layout]>;
  }

  let {
    width,
    height,
    compact,
    initial,
    poster,
    script,
    rest,
    label,
    class: className = '',
    children,
  }: Props = $props();

  let slotWidth = $state(0);
  let stageEl = $state<HTMLElement | null>(null);
  let cursorEl = $state<HTMLElement | null>(null);
  let visible = $state(false);
  let pageVisible = $state(typeof document === 'undefined' ? true : !document.hidden);
  // The poster is the first frame; the playback effect below takes over from it.
  // svelte-ignore state_referenced_locally
  let scene = $state<S>(structuredClone($state.snapshot(poster) as S));
  let playing = $state(false);

  const layout = $derived<Layout>(
    compact && slotWidth > 0 && slotWidth < compact.below ? 'compact' : 'wide',
  );
  const designW = $derived(layout === 'compact' && compact ? compact.width : width);
  const designH = $derived(layout === 'compact' && compact ? compact.height : height);
  const scale = $derived(slotWidth > 0 ? Math.min(1, slotWidth / designW) : 1);
  const still = $derived(preferences.reducedMotion || !script);

  $effect(() => {
    const el = stageEl;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => (visible = entry?.isIntersecting ?? false), {
      threshold: 0.25,
    });
    io.observe(el);
    const onVisibility = () => (pageVisible = !document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  });

  // Play the loop while on screen; any change (layout, motion, visibility) stops it and starts over.
  $effect(() => {
    const el = stageEl;
    const run = script;
    const currentLayout = layout;
    if (!el || !run || still || !visible || !pageVisible) {
      playing = false;
      scene = structuredClone($state.snapshot(poster) as S);
      return;
    }
    const controller = new AbortController();
    const start = rest?.[currentLayout] ?? { x: designW / 2, y: designH + 40 };
    playing = Boolean(rest);
    const first = structuredClone($state.snapshot(initial) as S);
    (async () => {
      // Out of this effect's tracking: the script reads and writes the scene.
      await Promise.resolve();
      scene = first;
      while (!controller.signal.aborted) {
        const act = createAct<S>({
          stage: el,
          cursor: cursorEl,
          layout: currentLayout,
          signal: controller.signal,
          state: () => scene,
          apply: (patch) => Object.assign(scene, patch),
          rest: start,
        });
        await run(act);
      }
    })().catch((error: unknown) => {
      if (!(error instanceof Aborted)) console.error(error);
    });
    return () => controller.abort();
  });
</script>

<div
  class="ss-fit {className}"
  bind:clientWidth={slotWidth}
  style:max-width={`${designW}px`}
  style:height={`${designH * scale}px`}
>
  <div
    bind:this={stageEl}
    class="ss-stage"
    role="img"
    aria-label={label}
    data-layout={layout}
    data-still={still ? '' : undefined}
    style:width={`${designW}px`}
    style:height={`${designH}px`}
    style:transform={`scale(${scale})`}
  >
    {@render children(scene, layout)}
    {#if rest && playing}
      <Cursor bind:element={cursorEl} />
    {/if}
  </div>
</div>
