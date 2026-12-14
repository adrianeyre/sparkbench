<!--
  A Component's datasheet card (#79): typical use, pinout, ratings and
  Settings, with a colour-band decoder on the resistor's card. Numbers come
  from the definition; words from translation messages.
-->
<script lang="ts">
  import type { ComponentDefinition, SettingSchema } from '../../model';
  import { m } from '../../paraglide/messages.js';
  import { text } from '../componentText';
  import { enumOptionName, settingLabel, unitSymbol } from '../settings/setting-text';
  import { formatSi } from '../simulation/format';
  import { listContent } from '../../learning/content/entries';
  import BoardStage from '../boards/BoardStage.svelte';
  import { quizRequest } from '../learning/quiz-request.svelte';
  import ColourDecoder from './ColourDecoder.svelte';
  import PinoutDiagram from './PinoutDiagram.svelte';
  import MainsSafetyNote from '../safety/MainsSafetyNote.svelte';
  import { pinName } from '../pinText';
  import {
    boardFacts,
    datasheetFor,
    needsHighVoltageSafetyNote,
    needsMainsSafetyNote,
    ratingValues,
    robotFacts,
    switchPositions,
    type RatingId,
  } from './datasheets';

  interface Props {
    definition: ComponentDefinition;
  }
  let { definition }: Props = $props();

  const RATING_NAMES: Record<RatingId, () => string> = {
    maxCurrent: m['library.rating.maxCurrent'],
    continuousCurrent: m['library.rating.continuousCurrent'],
    maxVoltage: m['library.rating.maxVoltage'],
    maxReverseVoltage: m['library.rating.maxReverseVoltage'],
    maxPower: m['library.rating.maxPower'],
  };

  const entry = $derived(datasheetFor(definition.id));
  const ratings = $derived(ratingValues(definition));
  const channels = $derived(
    (definition.ratings?.ratedChannels ?? []).map((c) => text(c.nameKey)).join(', '),
  );
  const settings = $derived(Object.entries(definition.settings));
  const board = $derived(boardFacts(definition));
  const robot = $derived(robotFacts(definition));
  const positions = $derived(switchPositions(definition));
  const pairText = (pairs: readonly (readonly [string, string])[]) =>
    pairs.length === 0
      ? m['library.datasheet.noConnection']()
      : pairs
          .map(([a, b]) =>
            m['library.datasheet.joins']({
              a: pinName(definition.id, a),
              b: pinName(definition.id, b),
            }),
          )
          .join('; ');
  const LANGUAGE_NAMES = { c: m['language.c'], python: m['language.python'] };

  function quantity(value: number, unit: string): string {
    return formatSi(value, unitSymbol(unit), 3).trim();
  }

  function describe(id: string, schema: SettingSchema): string {
    if (schema.type === 'boolean') {
      const value = schema.default ? m['library.datasheet.on']() : m['library.datasheet.off']();
      return m['library.datasheet.onOff']({ default: value });
    }
    if (schema.type === 'enum')
      return m['library.datasheet.options']({
        options: schema.options.map((o) => enumOptionName(id, o)).join(', '),
        default: enumOptionName(id, schema.default),
      });
    // The wiper is a fraction of the track, shown as a percentage.
    const show = (v: number) =>
      id === 'wiper' ? `${Math.round(v * 100)}` : quantity(v, schema.unit);
    return m['library.datasheet.range']({
      min: show(schema.min),
      max: show(schema.max),
      default: show(schema.default),
    });
  }

  /** The board's Rebuild the board Quiz (#183), started from here. */
  const rebuild = $derived(
    listContent('quizzes').find((q) => q.type === 'rebuild-board' && q.board === definition.id),
  );

  const uid = $props.id();
</script>

<div class="card" data-testid="datasheet" data-definition={definition.id}>
  {#if needsMainsSafetyNote(definition)}
    <MainsSafetyNote testid="datasheet-safety" />
  {/if}
  {#if needsHighVoltageSafetyNote(definition)}
    <MainsSafetyNote testid="datasheet-safety" kind="highVoltage" />
  {/if}
  <section aria-labelledby="{uid}-use">
    <h5 id="{uid}-use">{m['library.datasheet.typicalUse']()}</h5>
    <p>{entry?.use()}</p>
  </section>

  {#if definition.boardBody}
    <section aria-labelledby="{uid}-stage" data-testid="datasheet-stage">
      <h5 id="{uid}-stage">{m['boardStage.heading']()}</h5>
      <BoardStage {definition} name="datasheet-{definition.id}" />
      {#if rebuild}
        <button
          type="button"
          class="rebuild"
          data-testid="datasheet-rebuild"
          onclick={() => quizRequest.open(rebuild.id, 'rebuild-board')}
        >
          {m['quiz.rebuild.fromDatasheet']()}
        </button>
      {/if}
    </section>
  {/if}

  {#if board}
    <section aria-labelledby="{uid}-board" data-testid="datasheet-board">
      <h5 id="{uid}-board">{m['library.datasheet.board']()}</h5>
      <dl>
        <dt>{m['library.datasheet.chip']()}</dt>
        <dd>{board.chip}</dd>
        <dt>{m['library.datasheet.logicVoltage']()}</dt>
        <dd data-testid="datasheet-logic-voltage">{quantity(board.logicVoltage, 'V')}</dd>
        <dt>{m['library.datasheet.clock']()}</dt>
        <dd>{m['library.datasheet.clockValue']({ mhz: board.clockMHz })}</dd>
        <dt>{m['library.datasheet.memory']()}</dt>
        <dd>{m['library.datasheet.memoryValue']({ flash: board.flashKB, ram: board.ramKB })}</dd>
        <dt>{m['library.datasheet.adc']()}</dt>
        <dd>
          {board.analogPins === 0
            ? m['library.datasheet.noAdc']()
            : m['library.datasheet.adcValue']({
                count: board.analogPins,
                bits: board.adcBits,
                max: 2 ** board.adcBits - 1,
              })}
        </dd>
        <dt>{m['library.datasheet.languages']()}</dt>
        <dd>{board.languages.map((l) => LANGUAGE_NAMES[l]()).join(', ')}</dd>
      </dl>
      <p>
        {m['library.datasheet.logicVoltageNote']({
          voltage: quantity(board.logicVoltage, 'V'),
        })}
      </p>
      {#if board.spi.length > 0}
        <p data-testid="datasheet-spi">
          {m['library.datasheet.spi']({ ports: board.spi.join('; ') })}
        </p>
      {/if}
      {#if board.fiveVoltTolerant.length > 0}
        <p>
          {m['library.datasheet.fiveVoltTolerant']({ pins: board.fiveVoltTolerant.join(', ') })}
        </p>
      {/if}
    </section>
  {/if}

  {#if robot}
    <section aria-labelledby="{uid}-features" data-testid="datasheet-features">
      <h5 id="{uid}-features">{m['library.datasheet.features']()}</h5>
      <p>
        {m['library.datasheet.drive']({
          diameter: robot.diameter,
          ratio: robot.ratio,
          track: robot.track,
        })}
      </p>
      <ul>
        {#each robot.features as feature (feature.id)}
          <li data-feature={feature.id}>
            <span class="feature">{text(feature.nameKey)}</span>.
            {feature.pins.length === 0
              ? m['library.datasheet.noTerminals']()
              : m['library.datasheet.terminals']({
                  pins: feature.pins.map((p) => `${p.name} (${text(p.nameKey)})`).join(', '),
                })}
          </li>
        {/each}
      </ul>
    </section>
  {/if}

  <section aria-labelledby="{uid}-pinout">
    <h5 id="{uid}-pinout">{m['library.datasheet.pinout']()}</h5>
    <PinoutDiagram {definition} />
  </section>

  {#if positions.length > 0}
    <section aria-labelledby="{uid}-positions" data-testid="datasheet-positions">
      <h5 id="{uid}-positions">{m['library.datasheet.positions']()}</h5>
      <dl>
        {#each positions as position (position.on)}
          <dt>{position.on ? m['stimulus.stateOn']() : m['stimulus.stateOff']()}</dt>
          <dd data-testid="datasheet-position-{position.on ? 'on' : 'off'}">
            {pairText(position.pairs)}
          </dd>
        {/each}
      </dl>
    </section>
  {/if}

  <section aria-labelledby="{uid}-ratings">
    <h5 id="{uid}-ratings">{m['library.datasheet.ratings']()}</h5>
    {#if ratings.length === 0}
      <p>{m['library.datasheet.noRatings']()}</p>
    {:else}
      <dl>
        {#each ratings as rating (rating.id)}
          <dt>{RATING_NAMES[rating.id]()}</dt>
          <dd>
            {rating.atDefault
              ? m['library.datasheet.atDefault']({ value: quantity(rating.value, rating.unit) })
              : quantity(rating.value, rating.unit)}
          </dd>
        {/each}
      </dl>
      {#if channels}
        <p>{m['library.datasheet.channels']({ channels })}</p>
      {/if}
      {#if definition.ratings?.whenDamaged === 'open'}
        <p>{m['library.datasheet.whenDamagedOpen']()}</p>
      {:else if definition.ratings?.whenDamaged === 'short'}
        <p>{m['library.datasheet.whenDamagedShort']()}</p>
      {/if}
    {/if}
  </section>

  <section aria-labelledby="{uid}-settings">
    <h5 id="{uid}-settings">{m['library.datasheet.settings']()}</h5>
    {#if settings.length === 0}
      <p>{m['library.datasheet.noSettings']()}</p>
    {:else}
      <dl>
        {#each settings as [id, schema] (id)}
          <dt>{settingLabel(id, schema)}</dt>
          <dd>{describe(id, schema)}</dd>
        {/each}
      </dl>
    {/if}
    {#if definition.tolerance}
      <p>
        {m['library.datasheet.tolerance']({
          percent: Math.round(definition.tolerance.fraction * 100),
        })}
      </p>
    {/if}
  </section>

  {#if definition.id === 'resistor'}
    <ColourDecoder />
  {/if}
</div>

<style>
  .card {
    display: grid;
    gap: var(--space-3);
    padding-top: var(--space-2);
  }

  .rebuild {
    margin-top: var(--space-2);
  }

  h5 {
    margin: 0 0 var(--space-1);
    font-size: var(--font-size-md);
  }

  p {
    margin: 0 0 var(--space-1);
  }

  ul {
    margin: 0 0 var(--space-1);
    padding-inline-start: var(--space-4);
  }

  .feature {
    font-weight: 600;
  }

  dl {
    display: grid;
    grid-template-columns: minmax(8rem, max-content) 1fr;
    gap: var(--space-1) var(--space-3);
    margin: 0 0 var(--space-1);
  }

  dt {
    font-weight: 600;
  }

  dd {
    margin: 0;
    overflow-wrap: anywhere;
  }

  @media (max-width: 479.98px) {
    dl {
      grid-template-columns: 1fr;
      gap: 0;
    }

    dd {
      margin-bottom: var(--space-2);
    }
  }
</style>
