<!--
  The end of a Quiz (#120): the score, and question by question whether it
  was right first time. After a timed exam-mode Quiz it also shows the time
  used, and whether time ran out.
-->
<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import { formatClock } from './exam-timer.svelte';

  interface Props {
    score: number;
    total: number;
    /** One per question, in order: right first time, not, or never answered (null). */
    results: readonly { readonly label: string; readonly firstTry: boolean | null }[];
    exam: boolean;
    /** Set for a timed Quiz. */
    timed?: { readonly used: number; readonly limit: number; readonly expired: boolean } | null;
    onRestart: () => void;
  }
  let { score, total, results, exam, timed = null, onRestart }: Props = $props();

  let heading = $state<HTMLElement | null>(null);
  $effect(() => {
    heading?.focus();
  });
</script>

<section class="summary" aria-labelledby="quiz-summary-title" data-testid="quiz-summary">
  <h2 id="quiz-summary-title" tabindex="-1" bind:this={heading}>
    {exam ? m['quiz.summary.examTitle']() : m['quiz.summary.title']()}
  </h2>
  <div role="status" data-testid="quiz-result">
    <p class="score">{m['quiz.result']({ score, total })}</p>
    {#if timed}
      <p data-testid="quiz-summary-time">
        {timed.expired
          ? m['quiz.summary.timeUp']({ limit: formatClock(timed.limit) })
          : m['quiz.summary.time']({
              used: formatClock(timed.used),
              limit: formatClock(timed.limit),
            })}
      </p>
    {/if}
  </div>
  <table>
    <caption>{m['quiz.summary.caption']()}</caption>
    <thead>
      <tr>
        <th scope="col">{m['quiz.summary.question']()}</th>
        <th scope="col">{m['quiz.summary.firstTry']()}</th>
      </tr>
    </thead>
    <tbody>
      {#each results as r, i (i)}
        <tr
          data-testid="quiz-summary-item"
          data-first-try={r.firstTry === null ? 'unanswered' : r.firstTry}
        >
          <th scope="row">{m['quiz.question']({ n: i + 1, total: results.length })}: {r.label}</th>
          <td>
            {#if r.firstTry === true}
              <span aria-hidden="true">✓</span> {m['quiz.summary.right']()}
            {:else if r.firstTry === false}
              <span aria-hidden="true">✗</span> {m['quiz.summary.notFirst']()}
            {:else}
              <span aria-hidden="true">–</span> {m['quiz.summary.unanswered']()}
            {/if}
          </td>
        </tr>
      {/each}
    </tbody>
  </table>
  <button type="button" onclick={onRestart}>{m['quiz.again']()}</button>
</section>

<style>
  .summary {
    display: grid;
    gap: var(--space-2);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-lg);
  }

  h2:focus {
    outline: none;
  }

  p {
    margin: 0;
  }

  .score {
    font-size: var(--font-size-lg);
    font-weight: 600;
  }

  table {
    border-collapse: collapse;
    max-width: 40rem;
  }

  caption {
    text-align: left;
    font-weight: 600;
    padding-bottom: var(--space-1);
  }

  th,
  td {
    padding: var(--space-1) var(--space-2);
    border-bottom: 1px solid var(--color-border);
    text-align: left;
    font-weight: normal;
  }

  thead th {
    font-weight: 600;
  }

  button {
    justify-self: start;
  }
</style>
