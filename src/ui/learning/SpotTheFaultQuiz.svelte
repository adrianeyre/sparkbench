<!--
  Spot-the-fault Quiz (#84): each question shows a Circuit with one mistake;
  click the faulty Component or Wire on the 3D board, or choose it from the
  list (keyboard). A wrong choice shows the hint. Only first-try answers with
  no hint score. In exam mode the hint is never shown and a timer may run (#120).
-->
<script lang="ts">
  import { onDestroy } from 'svelte';
  import type { SpotTheFaultQuiz } from '../../learning/content/types';
  import type { Sections } from '../../learning/content/markdown';
  import { SpotRound, type FaultTarget } from '../../learning/quiz/spot-the-fault';
  import { wireColour } from '../../model';
  import { createHistory } from '../../model/commands/history';
  import { createCircuitStore } from '../../model/store';
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { CONTENT_STEPS } from '../loading/steps';
  import type { SceneController, SceneHighlight } from '../../scene';
  import { currentLocale } from '../i18n';
  import { componentName } from '../labels';
  import { colourName } from '../wireText';
  import EmbeddedBench from './EmbeddedBench.svelte';
  import { Countdown, examTimer } from './exam-timer.svelte';
  import Markdown from './Markdown.svelte';
  import { learningMode } from './mode.svelte';
  import { progress } from './progress.svelte';
  import QuizClock from './QuizClock.svelte';
  import QuizSummary from './QuizSummary.svelte';

  interface Props {
    id: string;
    onClose: () => void;
  }
  let { id, onClose }: Props = $props();

  let quiz = $state.raw<SpotTheFaultQuiz | null>(null);
  let text = $state.raw<Sections>({});
  let failed = $state(false);
  let round = $state.raw<SpotRound | null>(null);
  let tick = $state(0);
  let feedback = $state<'wrong' | 'right' | null>(null);
  /** The last answer was right: show its explanation until Next. */
  let explained = $state<string | null>(null);
  let focused = $state<FaultTarget | null>(null);
  let controller = $state.raw<SceneController | null>(null);
  let heading = $state<HTMLElement | null>(null);
  let countdown = $state.raw<Countdown | null>(null);
  let expired = $state(false);
  const store = createCircuitStore({ boards: [], components: [], wires: [] });
  const history = createHistory(store);

  /** Which of CONTENT_STEPS the content is on while it loads. */
  let loadStep = $state(1);

  $effect(() => {
    let cancelled = false;
    loadStep = 1;
    void import('../../learning/content/loader')
      .then(({ loadContent }) => {
        loadStep = 2;
        return loadContent('quizzes', id, currentLocale());
      })
      .then((loaded) => {
        if (cancelled || loaded.item.type !== 'spot-the-fault') return;
        quiz = loaded.item;
        text = loaded.text;
        start();
        queueMicrotask(() => heading?.focus());
      })
      .catch(() => {
        if (!cancelled) failed = true;
      });
    return () => {
      cancelled = true;
    };
  });

  onDestroy(() => countdown?.stop());

  function start() {
    if (!quiz) return;
    round = new SpotRound(quiz.questions);
    feedback = null;
    explained = null;
    countdown?.stop();
    expired = false;
    const limit = examTimer.limit;
    countdown = limit === null ? null : new Countdown(limit, expire);
    showQuestion();
  }

  function expire() {
    if (!round || round.finished) return;
    expired = true;
    void progress.complete('quizzes', id, { score: round.score, exam: learningMode.exam });
  }

  function showQuestion() {
    const q = round?.current;
    if (q) store.set(q.circuit);
    tick++;
  }

  const view = $derived.by(() => {
    void tick;
    if (!round) return null;
    return {
      index: round.index,
      total: round.total,
      score: round.score,
      results: round.results,
      finished: (round.finished && explained === null) || expired,
      hinted: round.hinted,
      question: round.current,
    };
  });

  const choices = $derived.by(() => {
    const q = view?.question;
    if (!q || explained !== null) return [];
    const components = q.circuit.components.map((c) => ({
      target: { type: 'component', id: c.id } as FaultTarget,
      label: componentName(c.definitionId),
    }));
    const wires = q.circuit.wires.map((w, i) => {
      const colour = wireColour(w.colour);
      return {
        target: { type: 'wire', id: w.id } as FaultTarget,
        label: colour
          ? m['quiz.spot.wire']({ n: i + 1, colour: colourName(colour) })
          : m['quiz.spot.wirePlain']({ n: i + 1 }),
      };
    });
    return [...components, ...wires];
  });

  // Keyboard focus on a choice rings it on the Bench: a Component gets a ring, a Wire an outline.
  const highlights = $derived<SceneHighlight[]>(
    focused?.type === 'component' ? [{ componentId: focused.id, kind: 'focus' }] : [],
  );
  $effect(() => {
    controller?.setHighlight(
      focused?.type === 'wire' ? { components: [], wires: [focused.id], pins: [] } : null,
    );
  });

  function answer(target: FaultTarget | null) {
    if (!round || round.finished || expired || explained !== null) return;
    const q = round.current;
    const result = round.answerWith(target);
    if (result.correct) {
      feedback = 'right';
      explained = q?.id ?? null;
      if (result.finished) {
        countdown?.stop();
        void progress.complete('quizzes', id, { score: round.score, exam: learningMode.exam });
      }
    } else {
      feedback = 'wrong';
    }
    tick++;
  }

  function next() {
    explained = null;
    feedback = null;
    focused = null;
    showQuestion();
  }

  const hintText = $derived(
    view?.question && feedback === 'wrong' && !learningMode.exam
      ? (text[`hint:${view.question.id}`] ?? '')
      : '',
  );
</script>

<article class="spot" aria-labelledby="spot-title" data-testid="spot-the-fault">
  <button type="button" class="back" onclick={onClose}>{m['quiz.back']()}</button>
  {#if failed}
    <p role="alert">{m['learning.loadFailed']()}</p>
  {:else if !quiz || !view}
    <LoadingIndicator
      title={m['loading.quiz']()}
      detail={CONTENT_STEPS[loadStep - 1]?.()}
      step={loadStep}
      steps={CONTENT_STEPS.length}
    />
  {:else}
    <h1 id="spot-title" tabindex="-1" bind:this={heading}>{text.title}</h1>
    <div class="bar">
      <p class="score" data-testid="quiz-score">
        {m['quiz.score']({ score: view.score, total: view.total })}
      </p>
      {#if countdown && !view.finished}
        <QuizClock {countdown} />
      {/if}
    </div>

    {#if view.finished}
      <QuizSummary
        score={view.score}
        total={view.total}
        exam={learningMode.exam}
        results={quiz.questions.map((q, i) => ({
          label: text[`question:${q.id}`] ?? q.id,
          firstTry: view.results[i] ?? null,
        }))}
        timed={countdown ? { used: countdown.used, limit: countdown.total, expired } : null}
        onRestart={start}
      />
    {:else}
      {#if explained === null}
        <p class="counter">{m['quiz.question']({ n: view.index + 1, total: view.total })}</p>
        <div class="prompt" data-testid="quiz-prompt">
          <Markdown source={text[`question:${view.question?.id ?? ''}`] ?? ''} headingLevel={3} />
        </div>
      {/if}
      <div
        class="feedback"
        role="status"
        aria-live="polite"
        data-testid="quiz-feedback"
        data-result={feedback}
      >
        {#if feedback === 'right' && explained}
          <p><strong><span aria-hidden="true">✓</span> {m['quiz.spot.right']()}</strong></p>
          <Markdown source={text[`explain:${explained}`] ?? ''} headingLevel={3} />
        {:else if feedback === 'wrong'}
          <p><span aria-hidden="true">✗</span> {m['quiz.spot.wrong']()}</p>
          {#if hintText}
            <div class="hint" data-testid="quiz-hint-text">
              <Markdown source={hintText} headingLevel={3} />
            </div>
          {/if}
        {/if}
      </div>
      {#if explained !== null}
        <button type="button" data-testid="quiz-next" onclick={next}>{m['quiz.next']()}</button>
      {/if}

      <EmbeddedBench
        name="spot"
        {store}
        {history}
        label={m['quiz.spot.benchLabel']()}
        selectable={false}
        {highlights}
        onPickTarget={(target) => answer(target)}
        onReady={(c) => (controller = c)}
      />

      {#if choices.length > 0}
        <div class="choices" role="group" aria-label={m['quiz.spot.choicesLabel']()}>
          {#each choices as choice (choice.target.type + choice.target.id)}
            <button
              type="button"
              data-testid="spot-choice"
              data-kind={choice.target.type}
              data-id={choice.target.id}
              onfocus={() => (focused = choice.target)}
              onblur={() => (focused = null)}
              onclick={() => answer(choice.target)}
            >
              {choice.label}
            </button>
          {/each}
        </div>
      {/if}
    {/if}
  {/if}
</article>

<style>
  .spot {
    display: grid;
    gap: var(--space-3);
  }

  .back {
    justify-self: start;
  }

  h1 {
    margin: 0;
    font-size: var(--font-size-xl);
  }

  h1:focus {
    outline: none;
  }

  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-4);
  }

  .score,
  .counter {
    margin: 0;
    font-weight: 700;
  }

  .prompt {
    font-size: var(--font-size-lg);
  }

  .feedback {
    min-height: 1.5em;
  }

  .feedback :global(p) {
    margin: 0 0 var(--space-1);
  }

  .hint {
    padding: var(--space-2) var(--space-3);
    border-left: 4px solid var(--color-focus);
    background: var(--color-surface-2);
  }

  .choices {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }

  button {
    justify-self: start;
  }
</style>
