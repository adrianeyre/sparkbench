<!--
  Predict-the-output Quiz (#85): read the question, type a voltage or current
  (units are fine: "4.5 V", "20mA"), then Run the Circuit to reveal what it
  really is. There is no stored answer: the Run measures it, and a prediction
  within the question's tolerance band is right. A miss shows the measured
  value and a worked explanation. First-try answers score; exam mode can add
  a timer (#120).
-->
<script lang="ts">
  import { onDestroy } from 'svelte';
  import type { PredictOutputQuiz } from '../../learning/content/types';
  import type { Sections } from '../../learning/content/markdown';
  import {
    measurementCheck,
    parseQuantity,
    predictionCorrect,
    PredictRound,
    unitOf,
  } from '../../learning/quiz/predict-output';
  import { liveMeasurement } from '../../model/checks/evaluate';
  import { createHistory } from '../../model/commands/history';
  import { builtInDefinitions } from '../../model/definitions';
  import { createCircuitStore } from '../../model/store';
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { CONTENT_STEPS } from '../loading/steps';
  import { CircuitState } from '../circuit-state.svelte';
  import { formatSig } from '../explain/explain-values';
  import { currentLocale } from '../i18n';
  import { SimulationClient } from '../simulation/client';
  import { RunController } from '../simulation/run-controller.svelte';
  import { hasRun } from '../simulation/run-machine';
  import { SimulationState } from '../simulation/simulation-state.svelte';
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

  /** Simulated time to settle before reading the value (s). */
  const SETTLE = 0.01;

  let quiz = $state.raw<PredictOutputQuiz | null>(null);
  let text = $state.raw<Sections>({});
  let failed = $state(false);
  let round = $state.raw<PredictRound | null>(null);
  let tick = $state(0);
  let input = $state('');
  let problem = $state('');
  let prediction = $state<number | null>(null);
  /** The measured value once the Run has settled, and whether the prediction was in the band. */
  let reveal = $state.raw<{ actual: number; correct: boolean } | null>(null);
  let running = $state(false);
  let heading = $state<HTMLElement | null>(null);
  let field = $state<HTMLInputElement | null>(null);
  let nextButton = $state<HTMLButtonElement | null>(null);
  let countdown = $state.raw<Countdown | null>(null);
  let expired = $state(false);

  const store = createCircuitStore({ boards: [], components: [], wires: [] });
  const history = createHistory(store);
  const quizEditor = new CircuitState(store, history);
  const simulation = new SimulationState(new SimulationClient());
  const run = new RunController(quizEditor, simulation, builtInDefinitions);
  let stopWatching: (() => void) | null = null;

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
        if (cancelled || loaded.item.type !== 'predict-output') return;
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

  onDestroy(() => {
    countdown?.stop();
    stopWatching?.();
    run.dispose();
  });

  function start() {
    if (!quiz) return;
    round = new PredictRound(quiz.questions.length);
    countdown?.stop();
    expired = false;
    const limit = examTimer.limit;
    countdown = limit === null ? null : new Countdown(limit, expire);
    showQuestion();
  }

  function expire() {
    if (!round || round.finished) return;
    expired = true;
    run.reset();
    void progress.complete('quizzes', id, { score: round.score, exam: learningMode.exam });
  }

  function showQuestion() {
    stopWatching?.();
    stopWatching = null;
    run.reset();
    const q = quiz?.questions[round?.index ?? 0];
    if (q) store.set(q.circuit);
    input = '';
    problem = '';
    prediction = null;
    reveal = null;
    running = false;
    tick++;
    queueMicrotask(() => field?.focus());
  }

  const view = $derived.by(() => {
    void tick;
    if (!round || !quiz) return null;
    const question = quiz.questions[round.index];
    return {
      index: round.index,
      total: round.total,
      score: round.score,
      results: round.results,
      finished: round.finished || expired,
      question,
      unit: question ? unitOf(question.target) : 'V',
    };
  });

  const unitName = (unit: 'V' | 'A') => (unit === 'A' ? m.unit_amp() : m.unit_volt());

  /** Checks the typed value, then Runs the Circuit and waits for it to settle. */
  async function check(event: SubmitEvent) {
    event.preventDefault();
    const q = view?.question;
    if (!q || !round || running || reveal || expired) return;
    const parsed = parseQuantity(input, unitOf(q.target));
    if (!parsed.ok) {
      problem =
        parsed.reason === 'wrongUnit'
          ? m['quiz.predict.wrongUnit']({ unit: unitName(unitOf(q.target)) })
          : m['quiz.predict.unreadable']();
      return;
    }
    problem = '';
    prediction = parsed.value;
    running = true;
    const check = measurementCheck(q.target, SETTLE);
    stopWatching = run.onSamples(() => {
      const samples = run.samples;
      if ((samples.at(-1)?.time ?? 0) < SETTLE) return;
      const live = liveMeasurement(check, {
        circuit: store.get(),
        definitions: builtInDefinitions,
        samples,
      });
      if (live?.value === null || live?.value === undefined || !round) return;
      stopWatching?.();
      stopWatching = null;
      const correct = predictionCorrect(parsed.value, live.value, q.tolerance);
      round.answer(correct);
      reveal = { actual: live.value, correct };
      running = false;
      if (round.index === round.total - 1) {
        countdown?.stop();
        void progress.complete('quizzes', id, { score: round.score, exam: learningMode.exam });
      }
      tick++;
      queueMicrotask(() => nextButton?.focus());
    });
    await run.run();
  }

  function next() {
    round?.next();
    if (round?.finished) {
      stopWatching?.();
      run.reset();
      tick++;
      return;
    }
    showQuestion();
  }

  /** The Run's latest values, to light the LEDs on the board. */
  function liveValues() {
    return hasRun(run.state) ? simulation.client.state.latest : null;
  }
</script>

<article class="predict" aria-labelledby="predict-title" data-testid="predict-output">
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
    <h1 id="predict-title" tabindex="-1" bind:this={heading}>{text.title}</h1>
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
    {:else if view.question}
      <p class="counter">{m['quiz.question']({ n: view.index + 1, total: view.total })}</p>
      <div class="prompt" data-testid="quiz-prompt">
        <Markdown source={text[`question:${view.question.id}`] ?? ''} headingLevel={3} />
      </div>
      <EmbeddedBench
        name="predict"
        {store}
        {history}
        label={m['quiz.predict.benchLabel']()}
        selectable={false}
        {liveValues}
      />
      <form onsubmit={check}>
        <label for="predict-answer">
          {m['quiz.predict.answerLabel']({ unit: unitName(view.unit) })}
        </label>
        <input
          id="predict-answer"
          type="text"
          autocomplete="off"
          inputmode="decimal"
          bind:value={input}
          bind:this={field}
          disabled={running || reveal !== null}
          aria-describedby="predict-answer-help"
          data-testid="predict-input"
        />
        <p id="predict-answer-help" class="help">
          {view.unit === 'A' ? m['quiz.predict.helpCurrent']() : m['quiz.predict.helpVoltage']()}
        </p>
        <button type="submit" data-testid="predict-check" disabled={running || reveal !== null}>
          {m['quiz.predict.check']()}
        </button>
      </form>

      <div
        class="feedback"
        role="status"
        aria-live="polite"
        data-testid="quiz-feedback"
        data-result={reveal ? (reveal.correct ? 'right' : 'wrong') : null}
      >
        {#if problem}
          <p>{problem}</p>
        {:else if running}
          <p>{m['quiz.predict.running']()}</p>
        {:else if reveal}
          {@const actual = formatSig(reveal.actual, unitName(view.unit))}
          {@const guess = formatSig(prediction ?? 0, unitName(view.unit))}
          {#if reveal.correct}
            <p data-testid="predict-actual">
              <strong>
                <span aria-hidden="true">✓</span>
                {m['quiz.predict.right']({ actual, guess })}
              </strong>
            </p>
          {:else}
            <p data-testid="predict-actual">
              <strong>
                <span aria-hidden="true">✗</span>
                {m['quiz.predict.wrong']({ actual, guess })}
              </strong>
            </p>
            <div class="explain" data-testid="predict-explanation">
              <Markdown source={text[`explain:${view.question.id}`] ?? ''} headingLevel={3} />
            </div>
          {/if}
        {/if}
      </div>
      {#if reveal}
        <button type="button" bind:this={nextButton} data-testid="quiz-next" onclick={next}>
          {m['quiz.next']()}
        </button>
      {/if}
    {/if}
  {/if}
</article>

<style>
  .predict {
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

  form {
    display: grid;
    gap: var(--space-1);
    max-width: 24rem;
  }

  label {
    font-weight: 600;
  }

  input {
    font-size: var(--font-size-lg);
  }

  .help {
    margin: 0;
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  .feedback {
    min-height: 1.5em;
  }

  .feedback :global(p) {
    margin: 0 0 var(--space-1);
  }

  .explain {
    padding: var(--space-2) var(--space-3);
    border-left: 4px solid var(--color-focus);
    background: var(--color-surface-2);
  }

  button {
    justify-self: start;
  }
</style>
