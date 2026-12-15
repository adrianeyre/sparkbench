<!--
  Resistor colour-band Quiz (#54): a 3D resistor (the #23 model) with four
  bands; type its value. Questions come from a seed (`?seed=` in the address
  repeats a Quiz). "Show colour names" labels every band in words.
-->
<script lang="ts">
  import type { ColourBandQuiz } from '../../learning/content/types';
  import {
    answerMatches,
    encodeBands,
    explainBands,
    generateQuestions,
    parseResistance,
    type BandMeaning,
  } from '../../learning/quiz/colour-bands';
  import type { Circuit } from '../../model/circuit';
  import { createHistory } from '../../model/commands/history';
  import { createCircuitStore } from '../../model/store';
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { CONTENT_STEPS } from '../loading/steps';
  import { currentLocale } from '../i18n';
  import { COLOURS } from '../settings/setting-text';
  import { formatSi } from '../simulation/format';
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

  function seedFromUrl(): number {
    const seed = Number(new URLSearchParams(window.location.search).get('seed'));
    if (Number.isInteger(seed) && seed > 0) return seed;
    return crypto.getRandomValues(new Uint32Array(1))[0]!;
  }

  const circuitFor = (ohms: number): Circuit => ({
    boards: [{ id: 'bb', kind: 'breadboard', position: { x: 0, y: 0, z: 0 }, rotation: 0 }],
    components: [
      {
        id: 'r',
        definitionId: 'resistor',
        placement: {
          type: 'board',
          boardId: 'bb',
          pins: { '1': { type: 'hole', holeId: 'c20' }, '2': { type: 'hole', holeId: 'c24' } },
        },
        rotation: 0,
        settings: { resistance: ohms },
      },
    ],
    wires: [],
  });

  let quiz = $state.raw<ColourBandQuiz | null>(null);
  let title = $state('');
  let failed = $state(false);
  let questions = $state.raw<number[]>([]);
  let index = $state(0);
  let score = $state(0);
  let input = $state('');
  let answered = $state<'right' | 'wrong' | null>(null);
  let problem = $state('');
  let showNames = $state(false);
  /** Right first time, per answered question (#120). */
  let results = $state.raw<boolean[]>([]);
  let countdown = $state.raw<Countdown | null>(null);
  let expired = $state(false);

  function startTimer() {
    countdown?.stop();
    expired = false;
    const limit = examTimer.limit;
    countdown = limit === null ? null : new Countdown(limit, expire);
  }

  function expire() {
    if (index >= questions.length) return;
    expired = true;
    void progress.complete('quizzes', id, { score, exam: learningMode.exam });
  }

  onDestroy(() => countdown?.stop());
  let heading = $state<HTMLElement | null>(null);
  let field = $state<HTMLInputElement | null>(null);
  let next = $state<HTMLButtonElement | null>(null);
  const store = createCircuitStore(circuitFor(1000));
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
        if (cancelled || loaded.item.type !== 'colour-bands') return;
        quiz = loaded.item;
        title = loaded.text.title ?? '';
        questions = generateQuestions(seedFromUrl(), loaded.item.questionCount);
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

  const value = $derived(questions[index]);
  const finished = $derived((questions.length > 0 && index >= questions.length) || expired);
  const meanings = $derived<BandMeaning[]>(
    value === undefined ? [] : explainBands(encodeBands(value)),
  );

  $effect(() => {
    if (value !== undefined) store.set(circuitFor(value));
  });

  const colourName = (colour: string) => COLOURS[colour]?.() ?? colour;

  function meaningText(band: BandMeaning, n: number): string {
    const colour = colourName(band.colour);
    if (band.role === 'digit') return m['quiz.bands.digit']({ n, colour, digit: band.digit });
    if (band.role === 'multiplier')
      return m['quiz.bands.multiplier']({
        n,
        colour,
        multiplier: band.multiplier.toLocaleString(currentLocale()),
      });
    return m['quiz.bands.tolerance']({ n, colour, percent: band.percent });
  }

  function check(event: SubmitEvent) {
    event.preventDefault();
    if (value === undefined || answered || expired) return;
    if (parseResistance(input) === null) {
      problem = m['quiz.bands.unreadable']();
      return;
    }
    problem = '';
    if (answerMatches(input, value)) {
      score += 1;
      answered = 'right';
    } else {
      answered = 'wrong';
    }
    results = [...results, answered === 'right'];
    queueMicrotask(() => next?.focus());
  }

  function nextQuestion() {
    index += 1;
    input = '';
    answered = null;
    problem = '';
    if (index >= questions.length) {
      countdown?.stop();
      void progress.complete('quizzes', id, { score, exam: learningMode.exam });
    } else {
      queueMicrotask(() => field?.focus());
    }
  }

  function restart() {
    questions = generateQuestions(seedFromUrl() + 1, quiz?.questionCount ?? 10);
    index = 0;
    score = 0;
    input = '';
    answered = null;
    results = [];
    startTimer();
  }
</script>

<article class="bands" aria-labelledby="bands-title" data-testid="colour-band-quiz">
  <button type="button" class="back" onclick={onClose}>{m['quiz.back']()}</button>
  {#if failed}
    <p role="alert">{m['learning.loadFailed']()}</p>
  {:else if !quiz}
    <LoadingIndicator
      title={m['loading.quiz']()}
      detail={CONTENT_STEPS[loadStep - 1]?.()}
      step={loadStep}
      steps={CONTENT_STEPS.length}
    />
  {:else}
    <h1 id="bands-title" tabindex="-1" bind:this={heading}>{title}</h1>
    <p class="score" data-testid="quiz-score">
      {m['quiz.score']({ score, total: questions.length })}
    </p>
    {#if countdown && !finished}
      <QuizClock {countdown} />
    {/if}

    {#if finished}
      <QuizSummary
        {score}
        total={questions.length}
        exam={learningMode.exam}
        results={questions.map((ohms, i) => ({
          label: formatSi(ohms, 'Ω', 2),
          firstTry: results[i] ?? null,
        }))}
        timed={countdown ? { used: countdown.used, limit: countdown.total, expired } : null}
        onRestart={restart}
      />
    {:else}
      <p class="counter">{m['quiz.question']({ n: index + 1, total: questions.length })}</p>
      <EmbeddedBench
        name="bands"
        {store}
        {history}
        selectable={false}
        label={m['quiz.bands.benchLabel']()}
        camera={{ target: { x: -25.4, y: 11, z: 8.9 }, azimuth: 0, polar: 38, distance: 42 }}
      />
      <button
        type="button"
        aria-pressed={showNames}
        data-testid="show-colour-names"
        onclick={() => (showNames = !showNames)}
      >
        {m['quiz.bands.showNames']()}
      </button>
      {#if showNames}
        <ol class="names" data-testid="colour-names">
          {#each meanings as band, i (i)}
            <li>{m['quiz.bands.band']({ n: i + 1, colour: colourName(band.colour) })}</li>
          {/each}
        </ol>
      {/if}

      <form onsubmit={check}>
        <label for="band-answer">{m['quiz.bands.answerLabel']()}</label>
        <input
          id="band-answer"
          type="text"
          autocomplete="off"
          inputmode="text"
          bind:value={input}
          bind:this={field}
          disabled={answered !== null}
          aria-describedby="band-answer-help"
        />
        <p id="band-answer-help" class="help">{m['quiz.bands.answerHelp']()}</p>
        <button type="submit" disabled={answered !== null}>{m['quiz.bands.check']()}</button>
      </form>

      <div class="feedback" role="status" aria-live="polite" data-testid="quiz-feedback">
        {#if problem}
          <p>{problem}</p>
        {:else if answered === 'right'}
          <p>{m['quiz.bands.right']({ value: formatSi(value ?? 0, 'Ω', 2) })}</p>
        {:else if answered === 'wrong'}
          <p>{m['quiz.bands.wrong']({ value: formatSi(value ?? 0, 'Ω', 2) })}</p>
          <ol data-testid="band-decoding">
            {#each meanings as band, i (i)}
              <li>{meaningText(band, i + 1)}</li>
            {/each}
          </ol>
        {/if}
      </div>
      {#if answered !== null}
        <button type="button" bind:this={next} onclick={nextQuestion} data-testid="quiz-next">
          {m['quiz.next']()}
        </button>
      {/if}
    {/if}
  {/if}
</article>

<style>
  .bands {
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

  .score {
    margin: 0;
    font-weight: 700;
  }

  .counter {
    margin: 0;
    color: var(--color-text-muted);
  }

  form {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: var(--space-1) var(--space-2);
  }

  form label {
    font-weight: 600;
  }

  form input {
    font-size: var(--font-size-md);
  }

  .help {
    grid-column: 1 / -1;
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }

  .names,
  .feedback ol {
    margin: 0;
    padding-left: 1.25rem;
  }

  .feedback p {
    margin: 0 0 var(--space-1);
    font-weight: 600;
  }

  button {
    justify-self: start;
  }

  @media (max-width: 480px) {
    form {
      grid-template-columns: 1fr;
    }
  }
</style>
