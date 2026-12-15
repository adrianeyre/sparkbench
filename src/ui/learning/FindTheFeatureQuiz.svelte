<!--
  Find the part on a board (#182): each question names a Board feature and
  the learner clicks it on the board's 3D model. Only first-try, hint-free
  answers score; Exam mode hides the hint. Keyboard: the arrow keys move a
  focus ring between the parts in reading order, Enter chooses one.
-->
<script lang="ts">
  import { onDestroy } from 'svelte';
  import type { FindTheFeatureQuiz } from '../../learning/content/types';
  import { FindTheFeatureRound } from '../../learning/quiz/find-the-feature';
  import { definitions, featureCentre, type ComponentDefinition } from '../../model';
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { CONTENT_STEPS } from '../loading/steps';
  import BoardStage from '../boards/BoardStage.svelte';
  import { featureName, featurePurpose } from '../featureText';
  import { currentLocale } from '../i18n';
  import { Countdown, examTimer } from './exam-timer.svelte';
  import { learningMode } from './mode.svelte';
  import { progress } from './progress.svelte';
  import QuizClock from './QuizClock.svelte';
  import QuizSummary from './QuizSummary.svelte';

  interface Props {
    id: string;
    onClose: () => void;
  }
  let { id, onClose }: Props = $props();

  let quiz = $state.raw<FindTheFeatureQuiz | null>(null);
  let board = $state.raw<ComponentDefinition | null>(null);
  let title = $state('');
  let failed = $state(false);
  let round = $state.raw<FindTheFeatureRound | null>(null);
  /** Bumped after every answer so derived values re-read the round. */
  let tick = $state(0);
  let feedback = $state('');
  let focused = $state<string | null>(null);
  let focusNote = $state('');
  let heading = $state<HTMLElement | null>(null);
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
        if (cancelled || loaded.item.type !== 'find-the-feature') return;
        const def = definitions.requireComponent(loaded.item.board);
        quiz = loaded.item;
        board = def;
        title = loaded.text.title ?? '';
        round = new FindTheFeatureRound(def);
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
      total: round.total,
      score: round.score,
      hinted: round.hinted,
      asked: round.asked,
    };
  });

  /** The parts in reading order (back row first, left to right), for the arrow keys. */
  const keyboardOrder = $derived(
    [...(board?.boardBody?.features ?? [])]
      .map((f) => ({ id: f.id, c: featureCentre(f) }))
      .sort((a, b) => a.c.z - b.c.z || a.c.x - b.c.x)
      .map((f) => f.id),
  );

  // Exam mode hides the hint (#52).
  const highlights = $derived(
    view?.hinted && view.asked && !learningMode.exam ? [view.asked.id] : [],
  );

  function answer(featureId: string | null) {
    if (!round || round.finished || expired) return;
    const result = round.answerWith(featureId);
    if (result.correct) {
      feedback = m['quiz.feature.correct']({
        name: featureName(result.feature),
        purpose: featurePurpose(result.feature),
      });
      if (result.finished) {
        countdown?.stop();
        focused = null;
        void progress.complete('quizzes', id, { score: round.score, exam: learningMode.exam });
      }
    } else {
      feedback = result.clicked
        ? m['quiz.feature.wrong']({ name: featureName(result.clicked) })
        : m['quiz.feature.missed']();
    }
    tick++;
  }

  function onKeydown(event: KeyboardEvent) {
    const order = keyboardOrder;
    if (order.length === 0) return;
    const index = focused === null ? -1 : order.indexOf(focused);
    let next: number | null = null;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
      next = index < 0 ? 0 : (index + 1) % order.length;
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      next = index < 0 ? order.length - 1 : (index - 1 + order.length) % order.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = order.length - 1;
    else if ((event.key === 'Enter' || event.key === ' ') && focused !== null) {
      event.preventDefault();
      answer(focused);
      return;
    } else if (event.key === 'Escape' && focused !== null) {
      event.preventDefault();
      focused = null;
      focusNote = '';
      return;
    }
    if (next === null) return;
    event.preventDefault();
    focused = order[next] ?? null;
    // The part's number, never its name: that would give the answer away.
    focusNote = m['quiz.feature.focused']({ n: next + 1, total: order.length });
  }

  function hint() {
    round?.useHint();
    tick++;
  }

  function restart() {
    if (!board) return;
    round = new FindTheFeatureRound(board);
    feedback = '';
    focused = null;
    startTimer();
    tick++;
  }

  const uid = $props.id();
</script>

<article class="find" aria-labelledby="{uid}-title" data-testid="find-the-feature">
  <button type="button" class="back" onclick={onClose}>{m['quiz.back']()}</button>
  {#if failed}
    <p role="alert">{m['learning.loadFailed']()}</p>
  {:else if !quiz || !board || !view}
    <LoadingIndicator
      title={m['loading.quiz']()}
      detail={CONTENT_STEPS[loadStep - 1]?.()}
      step={loadStep}
      steps={CONTENT_STEPS.length}
    />
  {:else}
    <h1 id="{uid}-title" tabindex="-1" bind:this={heading}>{title}</h1>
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
        results={round!.questions.map((f, i) => ({
          label: featureName(f),
          firstTry: view.results[i] ?? null,
        }))}
        timed={countdown ? { used: countdown.used, limit: countdown.total, expired } : null}
        onRestart={restart}
      />
    {:else if view.asked}
      <p class="prompt" data-testid="quiz-prompt" data-feature={view.asked.id}>
        {m['quiz.feature.prompt']({ name: featureName(view.asked) })}
      </p>
      {#if !learningMode.exam}
        <button type="button" data-testid="quiz-hint" disabled={view.hinted} onclick={hint}>
          {m['quiz.feature.hint']()}
        </button>
      {/if}
    {/if}
    <p class="feedback" role="status" aria-live="polite" data-testid="quiz-feedback">{feedback}</p>

    <p class="help" id="{uid}-help">{m['quiz.feature.stageHelp']()}</p>
    <BoardStage
      definition={board}
      name="quiz"
      controls="views"
      {highlights}
      focus={view.finished ? null : focused}
      describedby="{uid}-help"
      onpick={(featureId) => answer(featureId)}
      onkeydown={onKeydown}
    />
    <p class="visually-hidden" aria-live="polite" data-testid="quiz-focus" data-on={focused}>
      {focusNote}
    </p>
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

  .prompt {
    margin: 0;
    font-size: var(--font-size-lg);
    font-weight: 600;
  }

  .feedback,
  .help {
    margin: 0;
  }

  .feedback {
    min-height: 1.5em;
  }

  .help {
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }

  button {
    justify-self: start;
  }
</style>
