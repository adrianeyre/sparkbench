<!--
  The Quiz section (#53, #54, #84, #85): each Quiz with its best score,
  opening into the find-the-part, colour-band, spot-the-fault or
  predict-the-output Quiz.
-->
<script lang="ts">
  import QuizIllustration from '../illustrations/QuizIllustration.svelte';
  import { listContent, localised } from '../../learning/content/entries';
  import { TOPICS } from '../../learning/content/types';
  import { topicCounts } from '../../learning/progress/record';
  import { m } from '../../paraglide/messages.js';
  import { currentLocale } from '../i18n';
  import ColourBandQuiz from './ColourBandQuiz.svelte';
  import FindTheFeatureQuiz from './FindTheFeatureQuiz.svelte';
  import FindThePartQuiz from './FindThePartQuiz.svelte';
  import { formatClock } from './exam-timer.svelte';
  import { quizRequest } from './quiz-request.svelte';
  import RebuildBoardQuiz from './RebuildBoardQuiz.svelte';
  import PredictOutputQuiz from './PredictOutputQuiz.svelte';
  import SpotTheFaultQuiz from './SpotTheFaultQuiz.svelte';
  import { savedLayout } from '../saved-layout.svelte';
  import { progress } from './progress.svelte';
  import TopicAccordion from './TopicAccordion.svelte';
  import { TOPIC_NAMES } from './topicText';

  const quizzes = listContent('quizzes');
  const language = currentLocale();
  const counts = $derived(topicCounts(quizzes, progress.record, 'quizzes'));
  // Topics in course order, each an accordion section (ADR-0060).
  const topics = TOPICS.filter((t) => quizzes.some((q) => q.topic === t));
  let open = $state<{ id: string; type: string } | null>(quizRequest.take());
  let list = $state<HTMLElement | null>(null);

  $effect(() => {
    void progress.ready();
  });

  async function close() {
    const id = open?.id;
    open = null;
    // Back in the list, the Quiz's topic is open so focus can return to it.
    const topic = quizzes.find((q) => q.id === id)?.topic;
    if (topic) savedLayout.setOpen('quizzes.topics', topic, true);
    await Promise.resolve();
    list?.querySelector<HTMLElement>(`[data-quiz="${id}"]`)?.focus();
  }
</script>

<section class="quiz page" aria-labelledby="quiz-heading">
  {#if open?.type === 'find-the-part'}
    <FindThePartQuiz id={open.id} onClose={close} />
  {:else if open?.type === 'colour-bands'}
    <ColourBandQuiz id={open.id} onClose={close} />
  {:else if open?.type === 'spot-the-fault'}
    <SpotTheFaultQuiz id={open.id} onClose={close} />
  {:else if open?.type === 'predict-output'}
    <PredictOutputQuiz id={open.id} onClose={close} />
  {:else if open?.type === 'find-the-feature'}
    <FindTheFeatureQuiz id={open.id} onClose={close} />
  {:else if open?.type === 'rebuild-board'}
    <RebuildBoardQuiz id={open.id} onClose={close} />
  {:else}
    <header class="page-header has-illustration">
      <div class="hero-copy">
        <h1 id="quiz-heading">{m['app.section.quiz.title']()}</h1>
        <p class="intro">{m['quiz.intro']()}</p>
      </div>
      <QuizIllustration />
    </header>
    <div class="topics" bind:this={list}>
      {#each topics as topic, index (topic)}
        {@const c = counts.get(topic)}
        <TopicAccordion
          group="quizzes.topics"
          {topic}
          name={TOPIC_NAMES[topic]()}
          done={c?.done ?? 0}
          total={c?.total ?? 0}
          counter={m['quiz.counter']({
            done: c?.done ?? 0,
            total: c?.total ?? 0,
            topic: TOPIC_NAMES[topic](),
          })}
          counterId="quiz-counter"
          openByDefault={index === 0}
        >
          <ul>
            {#each quizzes.filter((q) => q.topic === topic) as quiz (quiz.id)}
              {@const best = progress.record.completed.quizzes[quiz.id]}
              <li>
                <button
                  type="button"
                  data-quiz={quiz.id}
                  onclick={() => (open = { id: quiz.id, type: quiz.type ?? '' })}
                >
                  <span class="tile" aria-hidden="true">
                    <svg class="icon-svg" viewBox="0 0 24 24" focusable="false">
                      {#if quiz.type === 'colour-bands'}
                        <!-- A resistor with its bands. -->
                        <path d="M2 12h4M18 12h4" /><rect
                          x="6"
                          y="8"
                          width="12"
                          height="8"
                          rx="3"
                        /><path d="M9.5 8v8M12.5 8v8M15 8v8" />
                      {:else if quiz.type === 'spot-the-fault'}
                        <!-- A warning triangle. -->
                        <path d="M12 4l9 16H3z" /><path d="M12 10v4M12 17v.5" />
                      {:else if quiz.type === 'predict-output'}
                        <!-- A waveform. -->
                        <path d="M3 12h3l3-7 4 14 3-7h5" />
                      {:else if quiz.type === 'rebuild-board'}
                        <!-- A chip with its legs, and a soldering iron tip. -->
                        <rect x="5" y="7" width="10" height="10" rx="1" /><path
                          d="M7 4v3M10 4v3M13 4v3M7 17v3M10 17v3M13 17v3M17 14l4-4"
                        />
                      {:else if quiz.type === 'find-the-feature'}
                        <!-- A board with a chip and a target on it. -->
                        <rect x="3" y="5" width="18" height="14" rx="2" /><circle
                          cx="14"
                          cy="12"
                          r="3"
                        /><path d="M6 9h3M6 12h3M6 15h3" />
                      {:else}
                        <!-- A target: find the Component. -->
                        <circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3" />
                      {/if}
                    </svg>
                  </span>
                  <span class="title">{localised(quiz.titles, language)}</span>
                  <span class="summary">{localised(quiz.summaries, language)}</span>
                  {#if best?.bestTime !== undefined}
                    <span class="best">
                      {m['quiz.bestTime']({ time: formatClock(best.bestTime) })}
                    </span>
                  {:else if best}
                    <span class="best">{m['quiz.best']({ score: best.bestScore })}</span>
                  {/if}
                </button>
              </li>
            {/each}
          </ul>
        </TopicAccordion>
      {/each}
    </div>
  {/if}
</section>

<style>
  .topics {
    display: grid;
    gap: var(--space-3);
  }

  ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(17rem, 100%), 1fr));
    gap: var(--space-4);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  button {
    display: grid;
    align-content: start;
    justify-items: start;
    gap: var(--space-2);
    width: 100%;
    height: 100%;
    padding: var(--space-4);
    border-radius: var(--radius-lg);
    text-align: left;
  }

  button:hover {
    border-color: var(--color-border-strong);
    background: var(--color-surface);
    box-shadow: var(--shadow-md);
  }

  /* The Quiz's kind at a glance: an icon on a tinted tile. */
  .tile {
    display: grid;
    place-items: center;
    width: 2.5rem;
    height: 2.5rem;
    margin-bottom: var(--space-1);
    border-radius: var(--radius-md);
    background: var(--color-accent-soft);
    color: var(--color-accent);
    font-size: var(--font-size-lg);
  }

  .title {
    font-weight: 700;
    font-size: var(--font-size-lg);
  }

  .summary {
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  .best {
    font-size: var(--font-size-sm);
    font-weight: 600;
    color: var(--color-success);
  }
</style>
