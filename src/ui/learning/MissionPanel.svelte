<!--
  The Mission panel (#48): the current Step's words, Step n of m, Back and
  Hint, Do this Step (#188), failure hints after a Run, and the completion
  screen. Step changes are announced through a polite live region. Exam mode
  (#52) hides the Hint and Do this Step controls and hint text.
-->
<script lang="ts">
  import { tick } from 'svelte';
  import { m } from '../../paraglide/messages.js';
  import { router } from '../router.svelte';
  import Markdown from './Markdown.svelte';
  import MainsSafetyNote from '../safety/MainsSafetyNote.svelte';
  import { missionUsesHighVoltage } from '../safety/high-voltage';
  import { missionState } from './mission.svelte';
  import { learningMode } from './mode.svelte';
  import QuizClock from './QuizClock.svelte';

  const active = $derived(missionState.active);
  const snapshot = $derived(missionState.snapshot);
  const total = $derived(active?.mission.steps.length ?? 0);
  // #284: a Mission with a nixie tube or its 170 V supply carries the high-voltage note.
  const highVoltage = $derived(active ? missionUsesHighVoltage(active.mission) : false);
  const stepText = $derived(snapshot?.step ? (active?.text[`step:${snapshot.step.id}`] ?? '') : '');
  const hintText = $derived(
    snapshot?.feedback && !learningMode.exam
      ? (active?.text[`hint:${snapshot.feedback}`] ?? '')
      : '',
  );
  /** The written hint for a Step with nothing to place, shown by the Hint button. */
  const tipText = $derived(
    missionState.hintVisible && snapshot?.step && snapshot.step.ghost.length === 0
      ? (active?.text[`tip:${snapshot.step.id}`] ?? '')
      : '',
  );
  const waitingForRun = $derived(
    !snapshot?.completed && snapshot?.lastResult?.pass === false && snapshot.lastResult.needsRun,
  );

  // Starting a Mission moves focus to its title, as opening a Lesson or Quiz does (#106).
  let heading: HTMLHeadingElement | undefined = $state();
  let focusedFor: string | null = null;
  $effect(() => {
    const id = active?.id ?? null;
    if (!id) focusedFor = null;
    else if (heading && id !== focusedFor) {
      focusedFor = id;
      heading.focus({ preventScroll: true });
    }
  });

  // Do this Step passes the Step and its button goes: keep keyboard focus in the panel.
  let doStepButton: HTMLButtonElement | null = $state(null);
  async function doStep() {
    missionState.doStep();
    await tick();
    if (!doStepButton) heading?.focus({ preventScroll: true });
  }

  function backToMissions() {
    missionState.leave();
    router.go('missions');
  }
</script>

{#if active && snapshot}
  <section class="mission" aria-labelledby="mission-title" data-testid="mission-panel">
    <header>
      <h2 id="mission-title" tabindex="-1" bind:this={heading}>{active.text.title}</h2>
      <p class="mode" data-testid="mission-mode" data-exam={learningMode.exam}>
        {learningMode.exam ? m['learning.mode.examActive']() : m['learning.mode.practiceActive']()}
      </p>
      {#if missionState.countdown && !snapshot.completed && !missionState.timeUp}
        <QuizClock countdown={missionState.countdown} />
      {/if}
    </header>
    {#if active.mission.topic === 'household-wiring'}
      <MainsSafetyNote testid="mission-safety" />
    {:else if highVoltage}
      <MainsSafetyNote testid="mission-safety" kind="highVoltage" />
    {/if}
    {#if missionState.timeUp && !snapshot.completed}
      <p class="time-up" role="alert" data-testid="mission-time-up">
        {m['mission.timeUp']({ n: snapshot.index + 1, total })}
      </p>
    {/if}

    {#if snapshot.completed}
      <div class="complete" role="status" aria-live="polite" data-testid="mission-complete">
        <h3>{m['mission.complete']()}</h3>
        <Markdown source={active.text.complete ?? ''} headingLevel={4} />
      </div>
      {#each active.mission.deeper as d (d)}
        <details class="deeper" data-testid="go-deeper">
          <summary>{m['mission.goDeeper']()}</summary>
          <Markdown source={active.text[`deeper:${d}`] ?? ''} headingLevel={4} />
        </details>
      {/each}
      <div class="actions">
        <button type="button" onclick={backToMissions}>{m['mission.backToList']()}</button>
        <button type="button" onclick={() => missionState.leave()}>
          {m['mission.keepBuilding']()}
        </button>
      </div>
    {:else}
      <div class="step" aria-live="polite" data-testid="mission-step">
        <p class="counter" data-testid="mission-step-counter">
          {m['mission.stepOf']({ n: snapshot.index + 1, total })}
        </p>
        <Markdown source={stepText} headingLevel={4} />
      </div>
      {#if tipText && !learningMode.exam}
        <div class="tip" data-testid="mission-tip">
          <Markdown source={tipText} headingLevel={4} />
        </div>
      {/if}
      {#if waitingForRun}
        <p class="run-note" data-testid="mission-needs-run">{m['mission.needsRun']()}</p>
      {/if}
      {#if hintText}
        <div class="feedback" role="status" data-testid="mission-feedback">
          <Markdown source={hintText} headingLevel={4} />
        </div>
      {/if}
      {#if missionState.doStepBlocked && missionState.canDoStep}
        <p class="blocked" role="status" data-testid="mission-do-step-blocked">
          {m['mission.doStepBlocked']()}
        </p>
      {/if}
      <div class="actions">
        <button type="button" onclick={() => missionState.back()} disabled={snapshot.index === 0}>
          {m['mission.back']()}
        </button>
        {#if !learningMode.exam}
          <button
            type="button"
            aria-pressed={missionState.hintVisible}
            data-testid="mission-hint"
            onclick={() => missionState.toggleHint()}
          >
            {m['mission.hint']()}
          </button>
        {/if}
        {#if missionState.canDoStep}
          <button
            type="button"
            data-testid="mission-do-step"
            bind:this={doStepButton}
            onclick={doStep}
          >
            {m['mission.doStep']()}
          </button>
        {/if}
        <button type="button" class="leave" onclick={() => missionState.leave()}>
          {m['mission.leave']()}
        </button>
      </div>
    {/if}
  </section>
{/if}

<style>
  .mission {
    display: grid;
    gap: var(--space-2);
    padding: var(--space-3) var(--space-4);
    max-height: 40vh;
    overflow: auto;
  }

  header {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: var(--space-1) var(--space-3);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-lg);
  }

  h2:focus {
    outline: none;
  }

  h3 {
    margin: 0 0 var(--space-1);
    font-size: var(--font-size-md);
  }

  .mode {
    margin: 0;
    padding: 0 var(--space-2);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-sm);
    font-size: var(--font-size-sm);
    font-weight: 600;
  }

  .mode[data-exam='true'] {
    border-color: var(--color-danger);
    color: var(--color-danger);
  }

  .counter {
    margin: 0 0 var(--space-1);
    font-size: var(--font-size-sm);
    font-weight: 600;
    color: var(--color-text-muted);
  }

  .time-up {
    margin: 0;
    padding: var(--space-1) var(--space-2);
    border-left: 4px solid var(--color-danger);
    font-weight: 600;
  }

  .run-note {
    margin: 0;
    font-size: var(--font-size-sm);
    font-style: italic;
  }

  .blocked {
    margin: 0;
    padding: var(--space-1) var(--space-2);
    border-left: 4px solid var(--color-focus);
    font-size: var(--font-size-sm);
  }

  .feedback {
    padding: var(--space-2) var(--space-3);
    border-left: 4px solid var(--color-focus);
    background: var(--color-surface-2);
  }

  .tip {
    padding: var(--space-2) var(--space-3);
    border: 1px dashed var(--color-accent);
    border-radius: var(--radius-md);
  }

  .complete {
    padding: var(--space-2) var(--space-3);
    border-left: 4px solid var(--color-success);
    background: var(--color-surface-2);
  }

  .deeper {
    padding: var(--space-1) var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  .deeper summary {
    cursor: pointer;
    font-weight: 600;
    /* At least the target size (WCAG 2.5.8; 44 px on touch), with the text centred. */
    box-sizing: border-box;
    min-height: var(--size-target);
    padding-block: max(0px, calc((var(--size-target) - 1lh) / 2));
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .leave {
    margin-left: auto;
  }
</style>
