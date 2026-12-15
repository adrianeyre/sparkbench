<!--
  Challenges (#55, #56): the list of starter Challenges, and for the one in
  progress its goal (and symptom), a live indicator of the measured value
  against the target band, the hint for the latest failure (practice mode,
  #52) and success.
  The content is loaded lazily the first time the panel opens.
-->
<script lang="ts">
  import { findEntry, listContent, localised } from '../../learning/content/entries';
  import type { ContentKind, ContentRef } from '../../learning/content/types';
  import { unlockState } from '../../learning/progress/record';
  import type { LiveMeasurement } from '../../model/checks/types';
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { CONTENT_STEPS } from '../loading/steps';
  import { formatSig } from '../explain/explain-values';
  import { currentLocale } from '../i18n';
  import { componentName } from '../labels';
  import { learningMode } from '../learning/mode.svelte';
  import { progress } from '../learning/progress.svelte';
  import type { RunController } from '../simulation/run-controller.svelte';
  import type { ChallengeSession } from './challenge-session.svelte';
  import { daily } from './daily.svelte';

  interface Props {
    session: ChallengeSession;
    run: RunController;
  }

  let { session, run }: Props = $props();

  const language = currentLocale();
  const challenges = listContent('challenges');
  let loadError = $state(false);
  let starting = $state<string | null>(null);
  /** Which of CONTENT_STEPS the Challenge being started is on. */
  let loadStep = $state(1);

  $effect(() => {
    void progress.ready();
  });

  const active = $derived(session.active);
  const groups = [
    { label: m.challenges_target(), items: challenges.filter((c) => c.type !== 'debug') },
    { label: m.challenges_debug(), items: challenges.filter((c) => c.type === 'debug') },
  ].filter((group) => group.items.length > 0);

  function titleOf(ref: ContentRef): string {
    const [kind, id] = ref.split('/') as [ContentKind, string];
    const entry = findEntry(kind, id);
    return entry ? localised(entry.titles, language) : ref;
  }

  /** Loads a Challenge's JSON and words (#46) and opens it on the Bench. */
  async function start(id: string) {
    starting = id;
    loadStep = 1;
    loadError = false;
    try {
      const { loadContent } = await import('../../learning/content/loader');
      loadStep = 2;
      const { item, text } = await loadContent('challenges', id, language);
      session.start({ id, item, text });
    } catch {
      loadError = true;
    } finally {
      starting = null;
    }
  }

  function unitFor(live: LiveMeasurement): string {
    switch (live.quantity) {
      case 'current':
        return m.unit_amp();
      case 'time':
        return m.unit_second();
      case 'temperature':
        return '°C';
      case 'brightness':
        return '';
      default:
        return m.unit_volt();
    }
  }

  /** The hint for the latest failure, written in the Challenge's Markdown as `## hint:<reason>`. */
  const hint = $derived.by(() => {
    const result = session.result;
    if (!active || !result || result.pass || learningMode.exam) return null;
    return active.text[`hint:${result.reason}`] ?? null;
  });

  const indicator = $derived.by(() => {
    const live = session.live;
    if (!live) return null;
    const unit = unitFor(live);
    const min = live.band.min ?? live.band.max ?? 0;
    const max = live.band.max ?? live.band.min ?? 0;
    const position =
      live.value === null
        ? m.challenge_no_value()
        : live.inBand
          ? m.challenge_in_band()
          : live.value < min
            ? m.challenge_below_band()
            : m.challenge_above_band();
    // Where the value sits on a scale from half the band's width below it to half above.
    const span = max - min || Math.abs(max) || 1;
    const low = min - span;
    const high = max + span;
    const fraction =
      live.value === null ? null : Math.min(1, Math.max(0, (live.value - low) / (high - low)));
    return {
      measured:
        live.value === null
          ? m.challenge_no_value()
          : m.challenge_measured({ value: formatSig(live.value, unit) }),
      target: m.challenge_target({
        min: formatSig(min, unit),
        max: formatSig(max, unit),
      }),
      position,
      fraction,
      inBand: live.inBand,
      level: live.level
        ? live.level.value === null
          ? null
          : m.challenge_level({
              value: formatSig(live.level.value, m.unit_volt()),
              threshold: formatSig(live.level.threshold, m.unit_volt()),
            })
        : null,
    };
  });

  const status = $derived.by(() => {
    if (session.completed) return m.challenge_success();
    const result = session.result;
    if (!result) return run.state === 'idle' ? m.challenge_press_run() : m.challenge_checking();
    if (result.pass) return m.challenge_success();
    return result.needsRun ? m.challenge_reason_needs_run() : m.challenge_not_yet();
  });
</script>

<section class="challenges" aria-labelledby="challenges-heading" data-testid="challenge-panel">
  <h2 id="challenges-heading">{m.challenges_heading()}</h2>

  {#if active}
    <article data-testid="challenge-active" data-challenge={active.id}>
      <p class="kind">
        {active.item.type === 'debug' ? m.challenges_debug() : m.challenges_target()}
      </p>
      <h3>{active.text.title}</h3>
      {#if active.item.type === 'debug' && active.text.summary}
        <h4>{m.challenge_symptom()}</h4>
        <p data-testid="challenge-symptom">{active.text.summary}</p>
      {/if}
      <h4>{m.challenge_goal()}</h4>
      <p data-testid="challenge-goal">{active.text.goal}</p>
      {#if session.allowed}
        <p class="muted">
          {m.challenge_allowed({
            names: session.allowed.map((id) => componentName(id)).join(', '),
          })}
        </p>
      {/if}

      {#if indicator && active.item.type !== 'debug'}
        <div class="indicator" data-testid="challenge-indicator" data-in-band={indicator.inBand}>
          <p data-testid="challenge-measured">{indicator.measured}</p>
          <p>{indicator.target}</p>
          {#if indicator.fraction !== null}
            <div class="scale" aria-hidden="true">
              <div class="band"></div>
              <div class="needle" style:left={`${indicator.fraction * 100}%`}></div>
            </div>
          {/if}
          <p class="position">
            <span aria-hidden="true">{indicator.inBand ? '✓' : '✗'}</span>
            {indicator.position}
          </p>
          {#if indicator.level}
            <p>{indicator.level}</p>
          {/if}
        </div>
      {/if}

      <p
        class="status"
        class:success={session.completed}
        role="status"
        aria-live="polite"
        data-testid="challenge-status"
        data-complete={session.completed}
      >
        {#if session.completed}<span aria-hidden="true">★</span>{/if}
        {status}
      </p>

      {#if hint}
        <button
          type="button"
          data-testid="challenge-hint"
          aria-expanded={session.hintVisible}
          aria-controls="challenge-hint-text"
          onclick={() => session.toggleHint()}
        >
          {session.hintVisible ? m.challenge_hide_hint() : m.challenge_show_hint()}
        </button>
        {#if session.hintVisible}
          <p id="challenge-hint-text" class="hint" data-testid="challenge-hint-text">{hint}</p>
        {/if}
      {/if}
      <p>
        <button type="button" data-testid="challenge-leave" onclick={() => session.leave()}>
          {m.challenge_leave()}
        </button>
      </p>
    </article>
  {:else}
    {#if loadError}
      <p role="alert">{m['learning.loadFailed']()}</p>
    {/if}
    <h3>{m['daily.heading']()}</h3>
    <div class="daily" data-testid="daily-challenge">
      <p class="muted">{m['daily.today']({ title: daily.title })}</p>
      <button type="button" data-testid="daily-start" onclick={() => session.start(daily.open())}>
        {daily.doneToday ? m['daily.again']() : m['daily.start']()}
      </button>
      <p data-testid="daily-streak" data-count={daily.count} data-best={daily.streak.best}>
        {#if daily.count > 0}
          <span aria-hidden="true">🔥</span>
          {m['daily.streak']({ count: daily.count, best: daily.streak.best })}
        {:else}
          {m['daily.streakNone']()}
        {/if}
      </p>
      {#if daily.doneToday}
        <p class="muted" data-testid="daily-done">
          <span aria-hidden="true">✓</span>
          {m['daily.doneToday']()}
        </p>
      {/if}
    </div>
    {#each groups as group (group.label)}
      <h3>{group.label}</h3>
      <ul class="list">
        {#each group.items as challenge (challenge.id)}
          {@const lock = unlockState(challenge, progress.record)}
          {@const done = progress.isCompleted(`challenges/${challenge.id}`)}
          <li data-locked={!lock.unlocked}>
            <button
              type="button"
              data-testid="challenge-start"
              data-challenge={challenge.id}
              disabled={!lock.unlocked || starting !== null}
              aria-busy={starting === challenge.id ? 'true' : undefined}
              onclick={() => start(challenge.id)}
            >
              {m.challenge_start({ title: localised(challenge.titles, language) })}
            </button>
            {#if starting === challenge.id}
              <LoadingIndicator
                title={m['loading.challenge']()}
                detail={CONTENT_STEPS[loadStep - 1]?.()}
                step={loadStep}
                steps={CONTENT_STEPS.length}
                compact
              />
            {/if}
            {#if !lock.unlocked}
              <p class="muted" data-testid="challenge-lock">
                <svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                </svg>
                {m['missions.locked']({ items: lock.missing.map(titleOf).join(', ') })}
              </p>
            {:else if done}
              <p class="muted"><span aria-hidden="true">✓</span> {m['learning.completed']()}</p>
            {/if}
          </li>
        {/each}
      </ul>
    {/each}
  {/if}
</section>

<style>
  .challenges {
    font-size: var(--font-size-sm);
  }

  h2 {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-lg);
  }

  h3 {
    margin: var(--space-2) 0 var(--space-1);
    font-size: var(--font-size-md);
  }

  h4 {
    margin: var(--space-2) 0 var(--space-1);
    font-size: var(--font-size-sm);
  }

  p {
    margin: var(--space-1) 0;
  }

  .kind,
  .muted {
    color: var(--color-text-muted);
  }

  .list {
    display: grid;
    gap: var(--space-1);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  button {
    text-align: left;
  }

  .indicator {
    margin: var(--space-2) 0;
    padding: var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  .scale {
    position: relative;
    height: 0.75rem;
    margin: var(--space-2) 0;
    border-radius: var(--radius-sm);
    background: var(--color-surface-2);
  }

  .band {
    position: absolute;
    inset: 0 33.33%;
    background: var(--color-success);
    opacity: 0.5;
  }

  .needle {
    position: absolute;
    top: -0.2rem;
    bottom: -0.2rem;
    width: 3px;
    margin-left: -1px;
    background: var(--color-text);
  }

  .position {
    font-weight: 600;
  }

  .status {
    padding: var(--space-2);
    border-left: 4px solid var(--color-border);
    background: var(--color-surface-2);
  }

  .status.success {
    border-left-color: var(--color-success);
    font-weight: 700;
  }

  .hint {
    margin: 0 0 var(--space-1);
    padding-left: var(--space-4);
  }
</style>
