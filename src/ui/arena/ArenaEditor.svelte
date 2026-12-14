<!--
  The arena editor (#210): presets, obstacles to add, the obstacle list, the
  selected obstacle's size, turn and place, goal zones (#211), the floor grip
  and the robot's start. Every change is one `setArena` command, so Undo reverses it. Sizes
  and places are shown in centimetres; the Arena is stored in metres.
  Locked while a Run exists, since an Arena Run is built from the arena.
-->
<script lang="ts">
  import {
    addGoal,
    addObstacle,
    arenaPreset,
    goalsOf,
    ARENA_PRESETS,
    FLOOR_GRIPS,
    OBSTACLE_KINDS,
    removeObstacle,
    resizeObstacle,
    rotateObstacle,
    moveObstacle,
    setStart,
    type ArenaDescription,
    type ArenaPreset,
    type FloorGrip,
    type ObstacleKind,
    addMarking,
    FLOOR_COLOURS,
    floorColourOf,
    MARKING_COLOURS,
    markingCentre,
    markingsOf,
    moveMarking,
    removeMarking,
    setFloorColour,
    updateMarking,
    type FloorColour,
    type MarkingChange,
    type MarkingColour,
  } from '../../model';
  import { m } from '../../paraglide/messages.js';
  import { markingTool, stopPainting } from './marking-tool.svelte';
  import { obstacleName } from './readout';
  import type { ArenaSelection } from './selection';

  interface Props {
    arena: ArenaDescription;
    selected: ArenaSelection;
    editable: boolean;
    /** Why it can't be edited, when a Mission or Challenge sets the arena (#211). */
    lockedBy?: 'run' | 'learning';
    onchange: (arena: ArenaDescription, select?: ArenaSelection) => void;
    onselect: (selection: ArenaSelection) => void;
    /** Turns the points clicked while drawing freehand into a line (#236). */
    onfinishline?: () => void;
  }
  let {
    arena,
    selected,
    editable,
    lockedBy = 'run',
    onchange,
    onselect,
    onfinishline,
  }: Props = $props();

  const presetNames: Record<ArenaPreset, () => string> = {
    empty: m['arena.preset.empty'],
    boxes: m['arena.preset.boxes'],
    maze: m['arena.preset.maze'],
    ramp: m['arena.preset.ramp'],
    oval: m['arena.preset.oval'],
    figureEight: m['arena.preset.figureEight'],
  };
  const floorColourNames: Record<FloorColour, () => string> = {
    light: m['arena.floorColour.light'],
    dark: m['arena.floorColour.dark'],
  };
  const tapeNames: Record<MarkingColour, () => string> = {
    black: m['arena.tape.black'],
    white: m['arena.tape.white'],
  };
  const ADDABLE_MARKINGS = ['straight', 'arc', 'patch'] as const;
  const addMarkingNames: Record<(typeof ADDABLE_MARKINGS)[number], () => string> = {
    straight: m['arena.editor.addStraight'],
    arc: m['arena.editor.addArc'],
    patch: m['arena.editor.addPatch'],
  };

  const markings = $derived(markingsOf(arena));
  const marking = $derived(
    selected?.kind === 'marking' ? markings.find((mk) => mk.id === selected.id) : undefined,
  );
  const mmOf = (metres: number) => Math.round(metres * 10000) / 10;

  function addTape(kind: 'straight' | 'arc' | 'patch') {
    const { arena: next, id } = addMarking(arena, kind, markingTool.colour, markingTool.width);
    onchange(next, { kind: 'marking', id });
  }

  /** A field that changes one number of the selected marking (cm, or degrees with `scale` 1). */
  function changeMarking(id: string, event: Event, change: (v: number) => MarkingChange) {
    const v = typed(event);
    if (v !== null) onchange(updateMarking(arena, id, change(v)));
  }
  const addNames: Record<ObstacleKind, () => string> = {
    box: m['arena.editor.addBox'],
    cylinder: m['arena.editor.addCylinder'],
    ramp: m['arena.editor.addRamp'],
  };
  const gripNames: Record<FloorGrip, () => string> = {
    tile: m['arena.grip.tile'],
    wood: m['arena.grip.wood'],
    carpet: m['arena.grip.carpet'],
  };

  const obstacle = $derived(
    selected?.kind === 'obstacle' ? arena.obstacles.find((o) => o.id === selected.id) : undefined,
  );
  const goals = $derived(goalsOf(arena));
  const goal = $derived(
    selected?.kind === 'goal' ? goals.find((g) => g.id === selected.id) : undefined,
  );
  const cm = (metres: number) => Math.round(metres * 1000) / 10;

  /** A number typed into a field, in centimetres or degrees, or null if it isn't one. */
  function typed(event: Event): number | null {
    const value = (event.currentTarget as HTMLInputElement).valueAsNumber;
    return Number.isFinite(value) ? value : null;
  }

  function add(kind: ObstacleKind) {
    const { arena: next, id } = addObstacle(arena, kind);
    onchange(next, { kind: 'obstacle', id });
  }

  function addGoalZone() {
    const { arena: next, id } = addGoal(arena);
    onchange(next, { kind: 'goal', id });
  }
</script>

<section class="editor" aria-labelledby="arena-editor-heading" data-testid="arena-editor">
  <h3 id="arena-editor-heading">{m['arena.editor.title']()}</h3>
  {#if !editable}
    <p class="note" data-testid="arena-editor-locked">
      {lockedBy === 'learning' ? m['arena.editor.lockedLearning']() : m['arena.editor.locked']()}
    </p>
  {/if}
  <fieldset disabled={!editable}>
    <legend>{m['arena.editor.presets']()}</legend>
    <div class="buttons">
      {#each ARENA_PRESETS as preset (preset)}
        <button
          type="button"
          data-testid="arena-preset-{preset}"
          onclick={() => onchange(arenaPreset(preset), null)}
        >
          {presetNames[preset]()}
        </button>
      {/each}
    </div>
  </fieldset>

  <fieldset disabled={!editable}>
    <legend>{m['arena.editor.obstacles']()}</legend>
    <div class="buttons">
      {#each OBSTACLE_KINDS as kind (kind)}
        <button type="button" data-testid="arena-add-{kind}" onclick={() => add(kind)}>
          <span aria-hidden="true">+</span>
          {addNames[kind]()}
        </button>
      {/each}
    </div>
    <ul class="items" data-testid="arena-items">
      {#each arena.obstacles as o (o.id)}
        <li>
          <button
            type="button"
            aria-pressed={selected?.kind === 'obstacle' && selected.id === o.id}
            data-testid="arena-item"
            data-obstacle={o.id}
            onclick={() => onselect({ kind: 'obstacle', id: o.id })}
          >
            {obstacleName(arena, o.id)}
          </button>
        </li>
      {/each}
      <li>
        <button
          type="button"
          aria-pressed={selected?.kind === 'start'}
          data-testid="arena-item-start"
          onclick={() => onselect({ kind: 'start' })}
        >
          {m['arena.editor.start']()}
        </button>
      </li>
    </ul>
  </fieldset>

  {#if obstacle}
    {@const o = obstacle}
    <fieldset disabled={!editable} data-testid="arena-obstacle-fields">
      <legend>{obstacleName(arena, o.id)}</legend>
      <div class="fields">
        <label>
          {o.kind === 'cylinder' ? m['arena.editor.diameter']() : m['arena.editor.length']()}
          <input
            type="number"
            min="2"
            max="500"
            step="1"
            value={cm(o.size.x)}
            data-testid="arena-field-length"
            onchange={(e) => {
              const v = typed(e);
              if (v !== null) onchange(resizeObstacle(arena, o.id, { x: v / 100 }));
            }}
          />
        </label>
        {#if o.kind !== 'cylinder'}
          <label>
            {m['arena.editor.width']()}
            <input
              type="number"
              min="2"
              max="500"
              step="1"
              value={cm(o.size.z)}
              data-testid="arena-field-width"
              onchange={(e) => {
                const v = typed(e);
                if (v !== null) onchange(resizeObstacle(arena, o.id, { z: v / 100 }));
              }}
            />
          </label>
        {/if}
        <label>
          {m['arena.editor.height']()}
          <input
            type="number"
            min="1"
            max="200"
            step="1"
            value={cm(o.size.y)}
            data-testid="arena-field-height"
            onchange={(e) => {
              const v = typed(e);
              if (v !== null) onchange(resizeObstacle(arena, o.id, { y: v / 100 }));
            }}
          />
        </label>
        <label>
          {m['arena.editor.turn']()}
          <input
            type="number"
            step="5"
            value={o.rotation}
            data-testid="arena-field-turn"
            onchange={(e) => {
              const v = typed(e);
              if (v !== null) onchange(rotateObstacle(arena, o.id, v));
            }}
          />
        </label>
        <label>
          {m['arena.editor.x']()}
          <input
            type="number"
            step="5"
            value={cm(o.position.x)}
            data-testid="arena-field-x"
            onchange={(e) => {
              const v = typed(e);
              if (v !== null) onchange(moveObstacle(arena, o.id, v / 100, o.position.z));
            }}
          />
        </label>
        <label>
          {m['arena.editor.z']()}
          <input
            type="number"
            step="5"
            value={cm(o.position.z)}
            data-testid="arena-field-z"
            onchange={(e) => {
              const v = typed(e);
              if (v !== null) onchange(moveObstacle(arena, o.id, o.position.x, v / 100));
            }}
          />
        </label>
      </div>
      <button
        type="button"
        class="remove"
        data-testid="arena-remove"
        onclick={() => onchange(removeObstacle(arena, o.id), null)}
      >
        {m['arena.editor.remove']()}
      </button>
    </fieldset>
  {/if}

  <fieldset disabled={!editable} data-testid="arena-goals">
    <legend>{m['arena.editor.goals']()}</legend>
    <p class="note">{m['arena.editor.goalsHelp']()}</p>
    <div class="buttons">
      <button type="button" data-testid="arena-add-goal" onclick={addGoalZone}>
        <span aria-hidden="true">+</span>
        {m['arena.editor.addGoal']()}
      </button>
    </div>
    {#if goals.length > 0}
      <ul class="items" data-testid="arena-goal-items">
        {#each goals as g (g.id)}
          <li>
            <button
              type="button"
              aria-pressed={selected?.kind === 'goal' && selected.id === g.id}
              data-testid="arena-goal-item"
              data-goal={g.id}
              onclick={() => onselect({ kind: 'goal', id: g.id })}
            >
              {obstacleName(arena, g.id)}
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </fieldset>

  {#if goal}
    {@const g = goal}
    <fieldset disabled={!editable} data-testid="arena-goal-fields">
      <legend>{obstacleName(arena, g.id)}</legend>
      <div class="fields">
        <label>
          {m['arena.editor.length']()}
          <input
            type="number"
            min="10"
            max="500"
            step="5"
            value={cm(g.size.x)}
            data-testid="arena-goal-length"
            onchange={(e) => {
              const v = typed(e);
              if (v !== null) onchange(resizeObstacle(arena, g.id, { x: v / 100 }));
            }}
          />
        </label>
        <label>
          {m['arena.editor.width']()}
          <input
            type="number"
            min="10"
            max="500"
            step="5"
            value={cm(g.size.z)}
            data-testid="arena-goal-width"
            onchange={(e) => {
              const v = typed(e);
              if (v !== null) onchange(resizeObstacle(arena, g.id, { z: v / 100 }));
            }}
          />
        </label>
        <label>
          {m['arena.editor.raised']()}
          <input
            type="number"
            min="0"
            max="200"
            step="1"
            value={cm(g.position.y)}
            data-testid="arena-goal-raised"
            onchange={(e) => {
              const v = typed(e);
              if (v !== null) onchange(resizeObstacle(arena, g.id, { y: v / 100 }));
            }}
          />
        </label>
        <label>
          {m['arena.editor.turn']()}
          <input
            type="number"
            step="5"
            value={g.rotation}
            data-testid="arena-goal-turn"
            onchange={(e) => {
              const v = typed(e);
              if (v !== null) onchange(rotateObstacle(arena, g.id, v));
            }}
          />
        </label>
        <label>
          {m['arena.editor.x']()}
          <input
            type="number"
            step="5"
            value={cm(g.position.x)}
            data-testid="arena-goal-x"
            onchange={(e) => {
              const v = typed(e);
              if (v !== null) onchange(moveObstacle(arena, g.id, v / 100, g.position.z));
            }}
          />
        </label>
        <label>
          {m['arena.editor.z']()}
          <input
            type="number"
            step="5"
            value={cm(g.position.z)}
            data-testid="arena-goal-z"
            onchange={(e) => {
              const v = typed(e);
              if (v !== null) onchange(moveObstacle(arena, g.id, g.position.x, v / 100));
            }}
          />
        </label>
      </div>
      <button
        type="button"
        class="remove"
        data-testid="arena-goal-remove"
        onclick={() => onchange(removeObstacle(arena, g.id), null)}
      >
        {m['arena.editor.remove']()}
      </button>
    </fieldset>
  {/if}

  <fieldset disabled={!editable} data-testid="arena-markings">
    <legend>{m['arena.editor.markings']()}</legend>
    <p class="note">{m['arena.editor.markingsHelp']()}</p>
    <fieldset class="choice">
      <legend>{m['arena.editor.floorColour']()}</legend>
      <div class="grips">
        {#each FLOOR_COLOURS as colour (colour)}
          <label>
            <input
              type="radio"
              name="arena-floor-colour"
              value={colour}
              checked={floorColourOf(arena) === colour}
              data-testid="arena-floor-{colour}"
              onchange={() => onchange(setFloorColour(arena, colour))}
            />
            {floorColourNames[colour]()}
          </label>
        {/each}
      </div>
    </fieldset>
    <fieldset class="choice">
      <legend>{m['arena.editor.tapeColour']()}</legend>
      <div class="grips">
        {#each MARKING_COLOURS as colour (colour)}
          <label>
            <input
              type="radio"
              name="arena-tape-colour"
              value={colour}
              checked={markingTool.colour === colour}
              data-testid="arena-tape-{colour}"
              onchange={() => (markingTool.colour = colour)}
            />
            {tapeNames[colour]()}
          </label>
        {/each}
      </div>
    </fieldset>
    <div class="fields">
      <label>
        {m['arena.editor.lineWidth']()}
        <input
          type="number"
          min="5"
          max="100"
          step="1"
          value={mmOf(markingTool.width)}
          data-testid="arena-line-width"
          onchange={(e) => {
            const v = typed(e);
            if (v !== null) markingTool.width = Math.min(0.1, Math.max(0.005, v / 1000));
          }}
        />
      </label>
    </div>
    <div class="buttons">
      {#each ADDABLE_MARKINGS as kind (kind)}
        <button type="button" data-testid="arena-add-{kind}" onclick={() => addTape(kind)}>
          <span aria-hidden="true">+</span>
          {addMarkingNames[kind]()}
        </button>
      {/each}
      <button
        type="button"
        aria-pressed={markingTool.painting}
        data-testid="arena-paint"
        onclick={() => {
          if (markingTool.painting) stopPainting();
          else markingTool.painting = true;
        }}
      >
        {m['arena.editor.paint']()}
      </button>
    </div>
    {#if markingTool.painting && editable}
      <p class="note" data-testid="arena-paint-help">{m['arena.editor.paintHelp']()}</p>
      <div class="buttons">
        <button
          type="button"
          data-testid="arena-paint-finish"
          disabled={markingTool.points.length < 2}
          onclick={() => onfinishline?.()}
        >
          {m['arena.editor.finishLine']({ n: String(markingTool.points.length) })}
        </button>
      </div>
    {/if}
    {#if markings.length > 0}
      <ul class="items" data-testid="arena-marking-items">
        {#each markings as mk (mk.id)}
          <li>
            <button
              type="button"
              aria-pressed={selected?.kind === 'marking' && selected.id === mk.id}
              data-testid="arena-marking-item"
              data-marking={mk.id}
              onclick={() => onselect({ kind: 'marking', id: mk.id })}
            >
              {obstacleName(arena, mk.id)}
            </button>
          </li>
        {/each}
      </ul>
    {/if}
  </fieldset>

  {#if marking}
    {@const mk = marking}
    <fieldset disabled={!editable} data-testid="arena-marking-fields">
      <legend>{obstacleName(arena, mk.id)}</legend>
      <fieldset class="choice">
        <legend>{m['arena.editor.tapeColour']()}</legend>
        <div class="grips">
          {#each MARKING_COLOURS as colour (colour)}
            <label>
              <input
                type="radio"
                name="arena-marking-colour"
                value={colour}
                checked={mk.colour === colour}
                data-testid="arena-marking-colour-{colour}"
                onchange={() => onchange(updateMarking(arena, mk.id, { colour }))}
              />
              {tapeNames[colour]()}
            </label>
          {/each}
        </div>
      </fieldset>
      <div class="fields">
        {#if mk.kind !== 'patch'}
          <label>
            {m['arena.editor.lineWidth']()}
            <input
              type="number"
              min="5"
              max="100"
              step="1"
              value={mmOf(mk.width)}
              data-testid="arena-marking-width"
              onchange={(e) => changeMarking(mk.id, e, (v) => ({ width: v / 1000 }))}
            />
          </label>
        {/if}
        {#if mk.kind === 'straight'}
          <label>
            {m['arena.editor.fromX']()}
            <input
              type="number"
              step="5"
              value={cm(mk.from.x)}
              data-testid="arena-marking-from-x"
              onchange={(e) =>
                changeMarking(mk.id, e, (v) => ({ from: { x: v / 100, z: mk.from.z } }))}
            />
          </label>
          <label>
            {m['arena.editor.fromZ']()}
            <input
              type="number"
              step="5"
              value={cm(mk.from.z)}
              data-testid="arena-marking-from-z"
              onchange={(e) =>
                changeMarking(mk.id, e, (v) => ({ from: { x: mk.from.x, z: v / 100 } }))}
            />
          </label>
          <label>
            {m['arena.editor.toX']()}
            <input
              type="number"
              step="5"
              value={cm(mk.to.x)}
              data-testid="arena-marking-to-x"
              onchange={(e) => changeMarking(mk.id, e, (v) => ({ to: { x: v / 100, z: mk.to.z } }))}
            />
          </label>
          <label>
            {m['arena.editor.toZ']()}
            <input
              type="number"
              step="5"
              value={cm(mk.to.z)}
              data-testid="arena-marking-to-z"
              onchange={(e) => changeMarking(mk.id, e, (v) => ({ to: { x: mk.to.x, z: v / 100 } }))}
            />
          </label>
        {:else if mk.kind === 'arc'}
          <label>
            {m['arena.editor.radius']()}
            <input
              type="number"
              min="5"
              max="500"
              step="5"
              value={cm(mk.radius)}
              data-testid="arena-marking-radius"
              onchange={(e) => changeMarking(mk.id, e, (v) => ({ radius: v / 100 }))}
            />
          </label>
          <label>
            {m['arena.editor.arcStart']()}
            <input
              type="number"
              step="15"
              value={mk.start}
              data-testid="arena-marking-start"
              onchange={(e) => changeMarking(mk.id, e, (v) => ({ start: v }))}
            />
          </label>
          <label>
            {m['arena.editor.arcSweep']()}
            <input
              type="number"
              min="-360"
              max="360"
              step="15"
              value={mk.sweep}
              data-testid="arena-marking-sweep"
              onchange={(e) => changeMarking(mk.id, e, (v) => ({ sweep: v }))}
            />
          </label>
        {:else if mk.kind === 'patch'}
          <label>
            {m['arena.editor.length']()}
            <input
              type="number"
              min="2"
              max="500"
              step="1"
              value={cm(mk.size.x)}
              data-testid="arena-marking-length"
              onchange={(e) =>
                changeMarking(mk.id, e, (v) => ({ size: { x: v / 100, z: mk.size.z } }))}
            />
          </label>
          <label>
            {m['arena.editor.width']()}
            <input
              type="number"
              min="2"
              max="500"
              step="1"
              value={cm(mk.size.z)}
              data-testid="arena-marking-patch-width"
              onchange={(e) =>
                changeMarking(mk.id, e, (v) => ({ size: { x: mk.size.x, z: v / 100 } }))}
            />
          </label>
          <label>
            {m['arena.editor.turn']()}
            <input
              type="number"
              step="5"
              value={mk.rotation}
              data-testid="arena-marking-turn"
              onchange={(e) => changeMarking(mk.id, e, (v) => ({ rotation: v }))}
            />
          </label>
        {/if}
        {#if mk.kind !== 'straight'}
          {@const centre = markingCentre(mk)}
          <label>
            {m['arena.editor.x']()}
            <input
              type="number"
              step="5"
              value={cm(centre.x)}
              data-testid="arena-marking-x"
              onchange={(e) => {
                const v = typed(e);
                if (v !== null) onchange(moveMarking(arena, mk.id, v / 100, centre.z));
              }}
            />
          </label>
          <label>
            {m['arena.editor.z']()}
            <input
              type="number"
              step="5"
              value={cm(centre.z)}
              data-testid="arena-marking-z"
              onchange={(e) => {
                const v = typed(e);
                if (v !== null) onchange(moveMarking(arena, mk.id, centre.x, v / 100));
              }}
            />
          </label>
        {/if}
      </div>
      <button
        type="button"
        class="remove"
        data-testid="arena-marking-remove"
        onclick={() => onchange(removeMarking(arena, mk.id), null)}
      >
        {m['arena.editor.remove']()}
      </button>
    </fieldset>
  {/if}

  <fieldset disabled={!editable} data-testid="arena-start-fields">
    <legend>{m['arena.editor.start']()}</legend>
    <div class="fields">
      <label>
        {m['arena.editor.x']()}
        <input
          type="number"
          step="5"
          value={cm(arena.start.x)}
          data-testid="arena-start-x"
          onchange={(e) => {
            const v = typed(e);
            if (v !== null) onchange(setStart(arena, { x: v / 100 }));
          }}
        />
      </label>
      <label>
        {m['arena.editor.z']()}
        <input
          type="number"
          step="5"
          value={cm(arena.start.z)}
          data-testid="arena-start-z"
          onchange={(e) => {
            const v = typed(e);
            if (v !== null) onchange(setStart(arena, { z: v / 100 }));
          }}
        />
      </label>
      <label>
        {m['arena.editor.heading']()}
        <input
          type="number"
          step="15"
          min="-180"
          max="180"
          value={arena.start.heading}
          data-testid="arena-start-heading"
          onchange={(e) => {
            const v = typed(e);
            if (v !== null) onchange(setStart(arena, { heading: v }));
          }}
        />
      </label>
    </div>
  </fieldset>

  <fieldset disabled={!editable}>
    <legend>{m['arena.editor.grip']()}</legend>
    <div class="grips">
      {#each FLOOR_GRIPS as grip (grip)}
        <label>
          <input
            type="radio"
            name="arena-grip"
            value={grip}
            checked={arena.floor.grip === grip}
            data-testid="arena-grip-{grip}"
            onchange={() => onchange({ ...arena, floor: { ...arena.floor, grip } })}
          />
          {gripNames[grip]()}
        </label>
      {/each}
    </div>
  </fieldset>
  <p class="note" id="arena-keys-help">{m['arena.editor.keys']()}</p>
</section>

<style>
  .editor h3 {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-md);
  }

  fieldset {
    margin: 0 0 var(--space-3);
    padding: 0;
    border: 0;
    min-width: 0;
  }

  legend {
    padding: 0;
    margin-bottom: var(--space-1);
    font-weight: 600;
  }

  .buttons {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }

  .items {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    margin: var(--space-2) 0 0;
    padding: 0;
    list-style: none;
  }

  .items button[aria-pressed='true'] {
    background: var(--color-accent-soft);
    box-shadow: inset 0 -3px 0 var(--color-accent);
  }

  .fields {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(6.5rem, 1fr));
    gap: var(--space-2);
  }

  .fields label {
    display: grid;
    gap: var(--space-1);
    font-size: var(--font-size-sm);
  }

  .fields input {
    width: 100%;
    min-width: 0;
  }

  .remove {
    margin-top: var(--space-2);
  }

  .choice {
    margin-bottom: var(--space-2);
  }

  .choice legend {
    font-weight: 400;
    font-size: var(--font-size-sm);
  }

  .grips {
    display: grid;
    gap: var(--space-1);
  }

  .grips label {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  .note {
    margin: 0 0 var(--space-2);
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }
</style>
