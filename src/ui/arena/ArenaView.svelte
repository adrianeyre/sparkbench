<!--
  The Arena (#208, ADR-0066, ADR-0074): the Circuit's Robot chassis driving on
  a floor among obstacles, drawn from poses sampled from the Run. A fixed
  camera above the arena, or a chase camera behind the robot (not with reduced
  motion), and a readout in words, announced politely now and then. Loaded on
  first use and kept mounted, like the Bench, so the Run and the scene carry on
  while another view is shown.

  The arena editor (#210) works here too, when there is no Run: click or drag
  an obstacle to move it, drag its handles to resize or turn it, drag the start
  marker; or, with the Arena focused, use the keys `keyEdit` lists.
-->
<script lang="ts">
  import { onMount } from 'svelte';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { afterPaint } from '../loading/paint';
  import { SCENE_STEPS } from '../loading/steps';
  import { definitions, ROBOT_CHASSIS } from '../../model';
  import { m } from '../../paraglide/messages.js';
  import type { ArenaCameraMode, ArenaScene } from '../../scene/arena/arena-scene';
  import type { CollisionEvent } from '../../sim/arena/types';
  import { editor } from '../editor.svelte';
  import { challenges, run, simulation } from '../session.svelte';
  import { missionState } from '../learning/mission.svelte';
  import { preferences } from '../settings/preferences.svelte';
  import { hasRun } from '../simulation/run-machine';
  import { arenaReadout, obstacleName, ReadoutAnnouncer } from './readout';
  import { arenaOf, robotChassisIds } from './robots';
  import { measuredDistance } from './sensors';
  import { installArenaTestHooks } from './test-hooks';
  import ArenaEditor from './ArenaEditor.svelte';
  import {
    describeSelection,
    keyEdit,
    selectedId,
    stillThere,
    type ArenaSelection,
  } from './selection';
  import {
    addFreehand,
    arenaItem,
    dragHandle,
    markingById,
    markingCentre,
    moveMarking,
    moveObstacle,
    resizeObstacle,
    setStart,
    type ArenaDescription,
    type ArenaPoint,
  } from '../../model';
  import { markingTool, stopPainting } from './marking-tool.svelte';
  import type { ArenaPick } from '../../scene/arena/arena-scene';
  import { isTypingTarget } from '../keyboard';

  interface Props {
    /** Shown now: the render loop runs only then. */
    active: boolean;
  }
  let { active }: Props = $props();

  let host = $state<HTMLDivElement | null>(null);
  let scene = $state.raw<ArenaScene | null>(null);
  let status = $state<'loading' | 'ready' | 'unsupported'>('loading');
  /** Which of SCENE_STEPS the Arena is on while it loads. */
  let loadStep = $state(1);

  const arena = $derived(arenaOf(editor.circuit));
  const robotIds = $derived(robotChassisIds(editor.circuit, definitions));
  /** The robot the readout and the chase camera follow. */
  const robotId = $derived(robotIds[0] ?? null);

  let cameraChoice = $state<ArenaCameraMode>('overhead');
  /** The chase camera moves on its own, so it is off with reduced motion. */
  const camera = $derived<ArenaCameraMode>(preferences.reducedMotion ? 'overhead' : cameraChoice);

  /** The robot is driving here: an Arena Run (not a Bench Run with the robot propped up). */
  const driving = $derived(run.arenaRun);
  const benchRun = $derived(hasRun(run.state) && !run.arenaRun);

  function poses() {
    if (!run.arenaRun) return null;
    return simulation.client.state.latest?.robots ?? null;
  }

  onMount(() => {
    let disposed = false;
    let cleanup: (() => void)[] = [];
    void (async () => {
      const [{ createRenderer, UnsupportedRendererError }, { ArenaScene }] = await Promise.all([
        import('../../scene/renderer'),
        import('../../scene/arena/arena-scene'),
      ]);
      loadStep = 2;
      try {
        const handle = await createRenderer();
        loadStep = 3;
        await afterPaint();
        if (disposed || !host) {
          handle.renderer.dispose();
          return;
        }
        const created = new ArenaScene(handle, host, {
          poses,
          goalName: (id) => obstacleName(arenaOf(editor.circuit), id),
        });
        const canvas = created.canvas;
        canvas.setAttribute('role', 'application');
        canvas.setAttribute('aria-label', m['arena.canvas.label']());
        canvas.setAttribute('aria-describedby', 'arena-keys-help arena-edit-status');
        canvas.tabIndex = 0;
        canvas.dataset.testid = 'arena-canvas';
        canvas.addEventListener('pointerdown', pointerDown);
        canvas.addEventListener('pointermove', pointerMove);
        canvas.addEventListener('pointerup', pointerUp);
        canvas.addEventListener('pointercancel', pointerCancel);
        canvas.addEventListener('keydown', keyDown);
        const observer = new ResizeObserver(() => {
          if (host) created.resize(host.clientWidth, host.clientHeight);
        });
        observer.observe(host);
        created.resize(host.clientWidth, host.clientHeight);
        scene = created;
        status = 'ready';
        if (new URLSearchParams(location.search).has('test-hooks'))
          cleanup.push(installArenaTestHooks(created));
        cleanup.push(() => {
          observer.disconnect();
          created.dispose();
          scene = null;
        });
      } catch (error) {
        if (error instanceof UnsupportedRendererError) status = 'unsupported';
        else throw error;
      }
    })();
    return () => {
      disposed = true;
      for (const fn of cleanup) fn();
      cleanup = [];
    };
  });

  $effect(() => {
    scene?.setActive(active);
  });
  $effect(() => {
    scene?.setArena(preview ?? arena);
  });
  $effect(() => {
    const robots = editor.circuit.components
      .filter((c) => robotIds.includes(c.id))
      .map((c) => ({ id: c.id, settings: c.settings }));
    const definition = robots[0] && definitions.component('robot-chassis');
    if (scene && definition) scene.setRobots(robots, definition);
  });
  $effect(() => {
    scene?.setCameraMode(camera);
  });
  $effect(() => {
    scene?.setTheme(preferences.benchTheme);
  });
  $effect(() => {
    scene?.setQuality(preferences.quality);
  });

  // ---- the readout -----------------------------------------------------------

  /** Bumped a few times a second while shown, so the readout follows the Run without re-rendering every frame. */
  let tick = $state(0);
  $effect(() => {
    if (!active) return;
    const timer = setInterval(() => (tick += 1), 250);
    return () => clearInterval(timer);
  });

  let collision = $state.raw<CollisionEvent | null>(null);
  onMount(() =>
    simulation.client.onCollisions((events) => {
      const started = events.filter((e) => e.started && e.robot === robotId).at(-1);
      if (started) collision = started;
    }),
  );
  // A new Run, or none, starts with no collision.
  $effect(() => {
    void run.runCount;
    if (!hasRun(run.state)) collision = null;
  });

  const lines = $derived.by(() => {
    void tick;
    const latest = driving ? simulation.client.state.latest : null;
    const pose = robotId ? latest?.robots?.[robotId] : undefined;
    const start = arena.start;
    return arenaReadout({
      pose: pose ?? {
        position: { x: start.x, y: 0, z: start.z },
        heading: start.heading,
        speed: 0,
        headAngle: ROBOT_CHASSIS.headForward,
        bumps: { left: false, right: false },
      },
      distance: driving && robotId ? measuredDistance(latest ?? null, robotId) : null,
      collision: driving ? collision : null,
      arena,
    });
  });

  const announcer = new ReadoutAnnouncer();
  let announcement = $state('');
  $effect(() => {
    const text = announcer.next(
      performance.now(),
      lines,
      driving ? collision : null,
      run.state === 'running' && driving,
    );
    if (text !== null) announcement = text;
  });
  $effect(() => {
    if (!active) announcer.reset();
  });

  // ---- the arena editor (#210) ----------------------------------------------

  /**
   * A Mission or Challenge sets its own arena, goal zones and all, so it can't
   * be changed while one is open (#211).
   */
  const learningLocked = $derived(missionState.active !== null || challenges.active !== null);
  /** The arena can be edited only with no Run: an Arena Run is built from it. */
  const editable = $derived(!hasRun(run.state) && !learningLocked);
  let selection = $state.raw<ArenaSelection>(null);
  /** The arena mid-drag: drawn, but not a command until the pointer lets go. */
  let preview = $state.raw<ArenaDescription | null>(null);
  /** What the editor last did, for screen readers. */
  let editStatus = $state('');

  // An obstacle removed (by Undo, say) is no longer selected.
  $effect(() => {
    const kept = stillThere(arena, selection);
    if (kept !== selection) selection = kept;
  });
  $effect(() => {
    scene?.setSelected(selectedId(selection));
  });

  function commit(next: ArenaDescription, select?: ArenaSelection) {
    if (select !== undefined) selection = select;
    if (JSON.stringify(next) === JSON.stringify(arena)) return;
    try {
      editor.apply({ type: 'setArena', arena: next });
    } catch {
      // Out of the arena's limits: nothing changes.
    }
  }

  function select(next: ArenaSelection) {
    selection = next;
    editStatus = describeSelection(arena, next);
  }

  interface Drag {
    readonly pick: ArenaPick;
    readonly pointerId: number;
    readonly from: ArenaDescription;
    /** Where the pointer grabbed, relative to what it grabbed (m). */
    readonly offset: { x: number; z: number };
    readonly startY: number;
    moved: boolean;
  }
  let drag: Drag | null = null;

  /** A freehand line being painted by dragging (#236): the pointer and the points so far. */
  let stroke: { pointerId: number; points: ArenaPoint[]; moved: boolean } | null = null;

  /** The dragged stroke's points, drawn as it grows. */
  let strokePoints = $state.raw<ArenaPoint[]>([]);
  // The line being drawn: clicked points, then any stroke being dragged.
  $effect(() => {
    const points = [...markingTool.points, ...strokePoints];
    scene?.setStroke(
      markingTool.painting && points.length > 1
        ? { points, colour: markingTool.colour, width: markingTool.width }
        : null,
    );
  });
  // Nothing can be painted while the arena is locked.
  $effect(() => {
    if (!editable && markingTool.painting) stopPainting();
  });

  /** Turns painted points into a freehand line: one command. */
  function finishLine(points: readonly ArenaPoint[]) {
    const added = addFreehand(arena, points, markingTool.colour, markingTool.width);
    markingTool.points = [];
    if (!added) return;
    commit(added.arena, { kind: 'marking', id: added.id });
    editStatus = describeSelection(added.arena, { kind: 'marking', id: added.id });
  }

  function paintDown(event: PointerEvent) {
    const point = scene?.floorPoint(event.clientX, event.clientY);
    if (!point) return;
    stroke = { pointerId: event.pointerId, points: [point], moved: false };
    strokePoints = [point];
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function paintMove(event: PointerEvent) {
    if (!stroke || !scene || event.pointerId !== stroke.pointerId) return;
    const point = scene.floorPoint(event.clientX, event.clientY);
    if (!point) return;
    const first = stroke.points[0]!;
    if (Math.hypot(point.x - first.x, point.z - first.z) > 0.02) stroke.moved = true;
    stroke.points.push(point);
    strokePoints = [...stroke.points];
  }

  function paintUp(event: PointerEvent) {
    if (!stroke || event.pointerId !== stroke.pointerId) return;
    const { points, moved } = stroke;
    stroke = null;
    strokePoints = [];
    // A drag paints a line at once; a click adds one point to the line being drawn.
    if (moved) finishLine([...markingTool.points, ...points]);
    else {
      markingTool.points = [...markingTool.points, points[0]!];
      editStatus = m['arena.editor.pointAdded']({ n: String(markingTool.points.length) });
    }
  }

  function pointerDown(event: PointerEvent) {
    if (!scene || event.button !== 0) return;
    if (editable && markingTool.painting) {
      paintDown(event);
      return;
    }
    const pick = scene.pick(event.clientX, event.clientY);
    if (!editable || !pick) {
      if (pick?.kind === 'obstacle' || pick?.kind === 'goal' || pick?.kind === 'marking')
        select({ kind: pick.kind, id: pick.id });
      else if (pick?.kind === 'start') select({ kind: 'start' });
      else if (!pick) selection = null;
      return;
    }
    const point = scene.floorPoint(event.clientX, event.clientY) ?? { x: 0, z: 0 };
    let offset = { x: 0, z: 0 };
    if (pick.kind === 'obstacle' || pick.kind === 'goal') {
      const o = arenaItem(arena, pick.id)!;
      offset = { x: point.x - o.position.x, z: point.z - o.position.z };
      select({ kind: pick.kind, id: pick.id });
    } else if (pick.kind === 'marking') {
      const mk = markingById(arena, pick.id)!;
      const centre = markingCentre(mk);
      offset = { x: point.x - centre.x, z: point.z - centre.z };
      select({ kind: 'marking', id: pick.id });
    } else if (pick.kind === 'start') {
      offset = { x: point.x - arena.start.x, z: point.z - arena.start.z };
      select({ kind: 'start' });
    }
    drag = {
      pick,
      pointerId: event.pointerId,
      from: arena,
      offset,
      startY: event.clientY,
      moved: false,
    };
    (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
    event.preventDefault();
  }

  function pointerMove(event: PointerEvent) {
    if (stroke) {
      paintMove(event);
      return;
    }
    if (!drag || !scene || event.pointerId !== drag.pointerId) return;
    const { pick, from } = drag;
    const point = scene.floorPoint(event.clientX, event.clientY);
    if (!point) return;
    let next: ArenaDescription;
    if (pick.kind === 'obstacle' || pick.kind === 'goal')
      next = moveObstacle(from, pick.id, point.x - drag.offset.x, point.z - drag.offset.z);
    else if (pick.kind === 'marking')
      next = moveMarking(from, pick.id, point.x - drag.offset.x, point.z - drag.offset.z);
    else if (pick.kind === 'start')
      next = setStart(from, { x: point.x - drag.offset.x, z: point.z - drag.offset.z });
    else if (pick.handle === 'height') {
      // Up the screen is taller: measured against a 10 cm post at the obstacle.
      const o = from.obstacles.find((item) => item.id === pick.id);
      if (!o) return;
      const base = scene.screenPoint({ ...o.position, y: 0 });
      const top = scene.screenPoint({ ...o.position, y: 0.1 });
      const perMetre = base && top ? Math.max(20, Math.abs(base.y - top.y) * 10) : 400;
      next = resizeObstacle(from, o.id, { y: o.size.y + (drag.startY - event.clientY) / perMetre });
    } else next = dragHandle(from, pick.id, pick.handle, point.x, point.z);
    drag.moved = true;
    preview = next;
  }

  function pointerUp(event: PointerEvent) {
    if (stroke) {
      paintUp(event);
      return;
    }
    if (!drag || event.pointerId !== drag.pointerId) return;
    const next = preview;
    drag = null;
    preview = null;
    if (next) {
      commit(next);
      editStatus = describeSelection(next, selection);
    }
  }

  function pointerCancel() {
    drag = null;
    preview = null;
    stroke = null;
    strokePoints = [];
  }

  function keyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target)) return;
    if (event.key === 'Escape' && markingTool.painting) {
      // Stops drawing and drops any unfinished line.
      stopPainting();
      editStatus = m['arena.editor.paintStopped']();
      event.preventDefault();
      return;
    }
    if (event.key === 'Escape' && selection) {
      selection = null;
      editStatus = '';
      event.preventDefault();
      return;
    }
    if (!editable) return;
    const before = selection;
    const edit = keyEdit(arena, selection, event.key, event.shiftKey);
    if (!edit) return;
    event.preventDefault();
    // Named before the edit: once removed, an obstacle has no name.
    const removed =
      (before?.kind === 'obstacle' || before?.kind === 'goal' || before?.kind === 'marking') &&
      edit.selection === null
        ? obstacleName(arena, before.id)
        : null;
    commit(edit.arena, edit.selection);
    editStatus =
      removed !== null
        ? m['arena.editor.removed']({ name: removed })
        : describeSelection(edit.arena, edit.selection);
  }

  function restartInArena() {
    run.reset();
    void run.run();
  }
</script>

<section
  class="arena"
  hidden={!active}
  aria-labelledby="arena-heading"
  data-testid="arena-view"
  data-camera={camera}
>
  <h2 id="arena-heading" class="visually-hidden">{m['view.arena']()}</h2>
  <div class="stage">
    <div class="canvas-host" bind:this={host}></div>
    {#if status === 'loading'}
      <div class="overlay-message">
        <LoadingIndicator
          title={m['loading.named']({ name: m['view.arena']() })}
          detail={SCENE_STEPS[loadStep - 1]?.()}
          step={loadStep}
          steps={SCENE_STEPS.length}
          tone="overlay"
        />
      </div>
    {:else if status === 'unsupported'}
      <div class="overlay-message" data-testid="arena-unsupported">
        <p>{m['bench.unsupported.body']()}</p>
      </div>
    {/if}
  </div>
  <div class="side">
    <div class="cameras" role="group" aria-label={m['arena.camera.label']()}>
      <button
        type="button"
        aria-pressed={camera === 'overhead'}
        data-testid="arena-camera-overhead"
        onclick={() => (cameraChoice = 'overhead')}
      >
        {m['arena.camera.overhead']()}
      </button>
      <button
        type="button"
        aria-pressed={camera === 'chase'}
        aria-describedby={preferences.reducedMotion ? 'arena-chase-off' : undefined}
        disabled={preferences.reducedMotion}
        data-testid="arena-camera-chase"
        onclick={() => (cameraChoice = 'chase')}
      >
        {m['arena.camera.chase']()}
      </button>
    </div>
    {#if preferences.reducedMotion}
      <p id="arena-chase-off" class="note" data-testid="arena-chase-off">
        {m['arena.camera.chaseOff']()}
      </p>
    {/if}
    {#if benchRun}
      <div class="notice" data-testid="arena-bench-run">
        <p>{m['arena.benchRun']()}</p>
        <button type="button" data-testid="arena-restart" onclick={restartInArena}>
          {m['arena.restart']()}
        </button>
      </div>
    {/if}
    <section class="readout" aria-labelledby="arena-readout-heading">
      <h3 id="arena-readout-heading">{m['arena.readout.title']()}</h3>
      <ul data-testid="arena-readout" aria-live="off">
        <li data-testid="arena-readout-position">{lines.position}</li>
        <li data-testid="arena-readout-heading">{lines.heading}</li>
        <li data-testid="arena-readout-speed">{lines.speed}</li>
        <li data-testid="arena-readout-head">{lines.head}</li>
        <li data-testid="arena-readout-distance">{lines.distance}</li>
        <li data-testid="arena-readout-bumps">{lines.bumps}</li>
        <li data-testid="arena-readout-collision">{lines.collision}</li>
        {#if lines.goal !== null}
          <li data-testid="arena-readout-goal">{lines.goal}</li>
        {/if}
      </ul>
      <p class="visually-hidden" role="status" aria-live="polite" data-testid="arena-announcement">
        {announcement}
      </p>
    </section>
    <ArenaEditor
      {arena}
      selected={selection}
      {editable}
      lockedBy={learningLocked ? 'learning' : 'run'}
      onchange={commit}
      onselect={select}
      onfinishline={() => finishLine(markingTool.points)}
    />
    <p
      id="arena-edit-status"
      class="visually-hidden"
      role="status"
      aria-live="polite"
      data-testid="arena-edit-status"
    >
      {editStatus}
    </p>
  </div>
</section>

<style>
  .arena {
    position: absolute;
    inset: 0;
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(15rem, 19rem);
    background: var(--color-bench-bg);
  }

  .arena[hidden] {
    display: none;
  }

  .stage {
    position: relative;
    min-height: 0;
    min-width: 0;
  }

  .canvas-host {
    position: absolute;
    inset: 0;
    overflow: hidden;
  }

  .canvas-host :global(.arena-canvas:focus-visible) {
    outline: 3px solid var(--color-focus);
    outline-offset: -3px;
  }

  .overlay-message {
    position: absolute;
    inset: auto 0 50% 0;
    margin: 0;
    padding: var(--space-3);
    text-align: center;
    color: var(--color-overlay-text);
  }

  .side {
    display: flex;
    flex-direction: column;
    gap: var(--space-3);
    padding: var(--space-3);
    overflow-y: auto;
    border-inline-start: 1px solid var(--color-border);
    background: var(--color-surface);
    color: var(--color-text);
  }

  /* The panel scrolls: nothing in it shrinks (the camera group clips, so it would). */
  .side > :global(*) {
    flex-shrink: 0;
  }

  .cameras {
    display: inline-flex;
    align-self: flex-start;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    overflow: hidden;
  }

  .cameras button {
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
  }

  .cameras button + button {
    border-left: 1px solid var(--color-border);
  }

  .cameras button[aria-pressed='true'] {
    background: var(--color-accent-soft);
    box-shadow: inset 0 -3px 0 var(--color-accent);
  }

  .note {
    margin: 0;
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  .notice {
    display: grid;
    gap: var(--space-2);
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--color-border);
    border-inline-start: 4px solid var(--color-accent);
    border-radius: var(--radius-md);
  }

  .notice p {
    margin: 0;
  }

  .notice button {
    justify-self: start;
  }

  .readout h3 {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-md);
  }

  .readout ul {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: var(--space-1);
    font-variant-numeric: tabular-nums;
  }

  /* Phones: the arena on top, the controls and readout under it. */
  @media (max-width: 767.98px) {
    .arena {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: minmax(12rem, 1fr) auto;
    }

    .side {
      max-height: 45vh;
      border-inline-start: 0;
      border-top: 1px solid var(--color-border);
    }
  }
</style>
