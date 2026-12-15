<!--
  Find-the-part Quiz (#53): name a Component kind, the learner clicks it on the
  3D board (rotate, zoom and flip the view as they like). Only first-try,
  no-hint answers score. Keyboard: Tab through the parts, Enter to choose.
-->
<script lang="ts">
  import type { FindThePartQuiz } from '../../learning/content/types';
  import { FindThePartRound } from '../../learning/quiz/find-the-part';
  import { createHistory } from '../../model/commands/history';
  import { createCircuitStore } from '../../model/store';
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { CONTENT_STEPS } from '../loading/steps';
  import type { SceneController, SceneHighlight } from '../../scene';
  import { currentLocale } from '../i18n';
  import { componentName } from '../labels';
  import EmbeddedBench from './EmbeddedBench.svelte';
  import { learningMode } from './mode.svelte';
  import { progress } from './progress.svelte';
  import { onDestroy } from 'svelte';
  import { Countdown, examTimer } from './exam-timer.svelte';
  import QuizClock from './QuizClock.svelte';
  import QuizSummary from './QuizSummary.svelte';

  interface Props {
    id: string;
    onClose: () => void;
  }
  let { id, onClose }: Props = $props();

  let quiz = $state.raw<FindThePartQuiz | null>(null);
  let title = $state('');
  let failed = $state(false);
  let session = $state.raw<{
    store: ReturnType<typeof createCircuitStore>;
    history: ReturnType<typeof createHistory>;
  } | null>(null);
  let round = $state.raw<FindThePartRound | null>(null);
  /** Bumped after every answer so derived values re-read the round. */
  let tick = $state(0);
  let feedback = $state('');
  let focused = $state<string | null>(null);
  let controller = $state.raw<SceneController | null>(null);
  let heading = $state<HTMLElement | null>(null);
  /** Exam timer (#120): set when the Quiz starts in exam mode with a timer. */
  let countdown = $state.raw<Countdown | null>(null);
  let expired = $state(false);

  function startTimer() {
    countdown?.stop();
    expired = false;
    const limit = examTimer.limit;
    countdown = limit === null ? null : new Countdown(limit, expire);
  }

  function expire() {
    if (!round || round.finished) return;
    expired = true;
    void progress.complete('quizzes', id, { score: round.score, exam: learningMode.exam });
  }

  onDestroy(() => countdown?.stop());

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
        if (cancelled || loaded.item.type !== 'find-the-part') return;
        quiz = loaded.item;
        title = loaded.text.title ?? '';
        const store = createCircuitStore(loaded.item.circuit);
        session = { store, history: createHistory(store) };
        round = new FindThePartRound(loaded.item);
        startTimer();
        queueMicrotask(() => heading?.focus());
      })
      .catch(() => {
        if (!cancelled) failed = true;
      });
    return () => {
      cancelled = true;
    };
  });

  const view = $derived.by(() => {
    void tick;
    if (!round) return null;
    return {
      finished: round.finished || expired,
      results: round.results,
      index: round.index,
      total: round.total,
      score: round.score,
      hinted: round.hinted,
      asked: round.askedKind,
      answer: round.answer,
    };
  });

  const highlights = $derived.by((): SceneHighlight[] => {
    const out: SceneHighlight[] = [];
    if (view?.hinted && view.answer) out.push({ componentId: view.answer, kind: 'hint' });
    if (focused) out.push({ componentId: focused, kind: 'focus' });
    return out;
  });

  function answer(componentId: string | null) {
    if (!round || round.finished || expired) return;
    const asked = round.askedKind;
    const result = round.answerWith(componentId);
    if (result.correct) {
      feedback = m['quiz.find.correct']({ name: componentName(asked ?? '') });
      if (result.finished) {
        countdown?.stop();
        void progress.complete('quizzes', id, { score: round.score, exam: learningMode.exam });
      }
    } else {
      feedback =
        result.clickedKind === null
          ? m['quiz.find.missed']()
          : m['quiz.find.wrong']({ name: componentName(result.clickedKind) });
    }
    tick++;
  }

  function hint() {
    round?.useHint();
    tick++;
  }

  function restart() {
    if (!quiz) return;
    round = new FindThePartRound(quiz);
    feedback = '';
    startTimer();
    tick++;
  }
</script>

<article class="find" aria-labelledby="find-title" data-testid="find-the-part">
  <button type="button" class="back" onclick={onClose}>{m['quiz.back']()}</button>
  {#if failed}
    <p role="alert">{m['learning.loadFailed']()}</p>
  {:else if !quiz || !session || !view}
    <LoadingIndicator
      title={m['loading.quiz']()}
      detail={CONTENT_STEPS[loadStep - 1]?.()}
      step={loadStep}
      steps={CONTENT_STEPS.length}
    />
  {:else}
    <h1 id="find-title" tabindex="-1" bind:this={heading}>{title}</h1>
    <div class="bar">
      <p class="score" data-testid="quiz-score">
        {m['quiz.score']({ score: view.score, total: view.total })}
      </p>
      {#if countdown && !view.finished}
        <QuizClock {countdown} />
      {/if}
      <div class="views" role="group" aria-label={m['quiz.view.label']()}>
        <button type="button" onclick={() => controller?.goToPreset('top')}>
          {m['quiz.view.top']()}
        </button>
        <button type="button" onclick={() => controller?.goToPreset('bottom')}>
          {m['quiz.view.flip']()}
        </button>
        <button type="button" onclick={() => controller?.goToPreset('threeQuarter')}>
          {m['quiz.view.reset']()}
        </button>
      </div>
    </div>

    {#if view.finished}
      <QuizSummary
        score={view.score}
        total={view.total}
        exam={learningMode.exam}
        results={quiz.questions.map((q, i) => ({
          label: componentName(
            quiz?.circuit.components.find((c) => c.id === q.answer)?.definitionId ?? '',
          ),
          firstTry: view.results[i] ?? null,
        }))}
        timed={countdown ? { used: countdown.used, limit: countdown.total, expired } : null}
        onRestart={restart}
      />
    {:else}
      <p class="prompt" data-testid="quiz-prompt">
        {m['quiz.find.prompt']({ name: componentName(view.asked ?? '') })}
      </p>
      <button type="button" data-testid="quiz-hint" disabled={view.hinted} onclick={hint}>
        {m['quiz.find.hint']()}
      </button>
    {/if}
    <p class="feedback" role="status" aria-live="polite" data-testid="quiz-feedback">{feedback}</p>

    <EmbeddedBench
      name="quiz"
      store={session.store}
      history={session.history}
      label={m['quiz.find.benchLabel']()}
      selectable={false}
      {highlights}
      onPick={(componentId) => answer(componentId)}
      onReady={(c) => (controller = c)}
    />

    {#if !view.finished}
      <div class="parts" role="group" aria-label={m['quiz.find.partsLabel']()}>
        {#each quiz.circuit.components as component, i (component.id)}
          <button
            type="button"
            data-part={component.id}
            onfocus={() => (focused = component.id)}
            onblur={() => (focused = null)}
            onclick={() => answer(component.id)}
          >
            {m['quiz.find.part']({ n: i + 1 })}
          </button>
        {/each}
      </div>
    {/if}
  {/if}
</article>

<style>
  .find {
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
    justify-content: space-between;
    gap: var(--space-2);
  }

  .score {
    margin: 0;
    font-weight: 700;
  }

  .views,
  .parts {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
  }

  .prompt {
    margin: 0;
    font-size: var(--font-size-lg);
    font-weight: 600;
  }

  .feedback {
    margin: 0;
    min-height: 1.5em;
  }

  button {
    justify-self: start;
  }
</style>
