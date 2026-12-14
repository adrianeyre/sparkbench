<!--
  Practice / exam mode (#52), global. Exam mode hides Ghost hints and hint
  text in Missions and Challenges, Explain mode values and auto-wire
  suggestions (#120); Step checks still run. In exam mode a timer can be set
  for Missions and Quizzes (#120).
-->
<script lang="ts">
  import Dropdown from '../Dropdown.svelte';
  import { m } from '../../paraglide/messages.js';
  import { examTimer, TIMER_CHOICES } from './exam-timer.svelte';
  import { learningMode } from './mode.svelte';
</script>

<div class="exam-controls">
  <button
    type="button"
    role="switch"
    class="exam"
    aria-checked={learningMode.exam}
    data-testid="exam-toggle"
    onclick={() => learningMode.setExam(!learningMode.exam)}
  >
    <span class="track" aria-hidden="true"><span class="thumb"></span></span>
    {m['learning.mode.exam']()}
  </button>
  {#if learningMode.exam}
    <label class="timer">
      <span>{m['exam.timer.label']()}</span>
      <Dropdown
        data-testid="exam-timer"
        value={String(examTimer.minutes)}
        options={TIMER_CHOICES.map((minutes) => ({
          value: String(minutes),
          label: minutes === 0 ? m['exam.timer.off']() : m['exam.timer.minutes']({ minutes }),
        }))}
        onchange={(value) => examTimer.set(Number(value))}
      />
    </label>
  {/if}
</div>

<style>
  .exam-controls {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }

  .exam {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    justify-self: start;
    min-height: var(--size-target);
    padding: var(--space-1) var(--space-2);
    font-weight: 600;
  }

  .track {
    position: relative;
    width: 2rem;
    height: 1.1rem;
    border-radius: 999px;
    background: var(--color-border-strong);
  }

  .thumb {
    position: absolute;
    top: 0.15rem;
    left: 0.15rem;
    width: 0.8rem;
    height: 0.8rem;
    border-radius: 50%;
    background: var(--color-surface);
    transition: transform 120ms ease;
  }

  [aria-checked='true'] .track {
    background: var(--color-danger);
  }

  [aria-checked='true'] .thumb {
    transform: translateX(0.9rem);
  }

  .timer {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    font-size: var(--font-size-sm);
  }

  .exam:focus-visible {
    outline: 3px solid var(--color-focus);
    outline-offset: 1px;
  }

  :global(html[data-motion='reduced']) .thumb {
    transition: none;
  }
</style>
