<!--
  The Lesson library (#57): the ten topics, each with its Lessons or "coming
  soon", and a per-topic counter (#51). Opening a Lesson loads its content.
-->
<script lang="ts">
  import LessonsIllustration from '../illustrations/LessonsIllustration.svelte';
  import { listContent, localised } from '../../learning/content/entries';
  import { LESSON_TOPICS } from '../../learning/content/types';
  import { topicCounts } from '../../learning/progress/record';
  import { m } from '../../paraglide/messages.js';
  import { currentLocale } from '../i18n';
  import LessonView from './LessonView.svelte';
  import TopicAccordion from './TopicAccordion.svelte';
  import { savedLayout } from '../saved-layout.svelte';
  import { progress } from './progress.svelte';
  import { TOPIC_DESCRIPTIONS, TOPIC_NAMES } from './topicText';
  import { lessonRequest } from './lesson-request.svelte';

  const lessons = listContent('lessons');
  const language = currentLocale();
  const counts = $derived(topicCounts(lessons, progress.record, 'lessons'));
  // A link from the Components index (#79) opens its Lesson straight away.
  let open = $state<string | null>(lessonRequest.take());
  let list = $state<HTMLElement | null>(null);

  $effect(() => {
    void progress.ready();
  });

  async function close() {
    const id = open;
    open = null;
    // Back in the list, the Lesson's topic is open so focus can return to it.
    const topic = lessons.find((l) => l.id === id)?.topic;
    if (topic) savedLayout.setOpen('lessons.topics', topic, true);
    await Promise.resolve();
    list?.querySelector<HTMLElement>(`[data-lesson="${id}"]`)?.focus();
  }
</script>

<section class="lessons page" aria-labelledby="lessons-heading">
  {#if open}
    <LessonView id={open} onClose={close} />
  {:else}
    <header class="page-header has-illustration">
      <div class="hero-copy">
        <h1 id="lessons-heading">{m['app.section.lessons.title']()}</h1>
        <p class="intro">{m['lessons.intro']()}</p>
      </div>
      <LessonsIllustration />
    </header>
    <div class="topics" bind:this={list}>
      {#each LESSON_TOPICS as topic, index (topic)}
        {@const items = lessons.filter((l) => l.topic === topic)}
        {@const count = counts.get(topic)}
        <TopicAccordion
          group="lessons.topics"
          {topic}
          name={TOPIC_NAMES[topic]()}
          done={count?.done ?? 0}
          total={count?.total ?? 0}
          counter={items.length === 0
            ? m['lessons.comingSoon']()
            : m['lessons.counter']({
                done: count?.done ?? 0,
                total: count?.total ?? 0,
                topic: TOPIC_NAMES[topic](),
              })}
          counterId="lesson-counter"
          openByDefault={index === 0}
        >
          {@const description = TOPIC_DESCRIPTIONS[topic]}
          {#if description}
            <p class="topic-description" data-testid="topic-description">{description()}</p>
          {/if}
          <ul>
            {#each items as lesson (lesson.id)}
              {@const completed = progress.isCompleted(`lessons/${lesson.id}`)}
              <li>
                <button
                  type="button"
                  class:completed
                  data-lesson={lesson.id}
                  onclick={() => (open = lesson.id)}
                >
                  <span class="text">
                    <span class="title">{localised(lesson.titles, language)}</span>
                    <span class="summary">{localised(lesson.summaries, language)}</span>
                    {#if completed}
                      <span class="done">
                        <svg
                          class="icon-svg"
                          viewBox="0 0 24 24"
                          aria-hidden="true"
                          focusable="false"
                        >
                          <path d="M5 12.5l4.5 4.5L19 7.5" />
                        </svg>
                        {m['learning.completed']()}
                      </span>
                    {/if}
                  </span>
                  <svg
                    class="icon-svg chevron"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d="M9 6l6 6-6 6" />
                  </svg>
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
  /* The topics: a stack of accordion sections (ADR-0060). */
  .topics {
    display: grid;
    gap: var(--space-3);
  }

  ul {
    margin: 0 calc(-1 * var(--space-2));
    grid-template-columns: repeat(auto-fill, minmax(min(20rem, 100%), 1fr));
    column-gap: var(--space-4);
    padding: 0;
    list-style: none;
    display: grid;
  }

  li + li {
    border-top: 1px solid var(--color-border);
  }

  /* A Lesson: a row, not a box in a box; the chevron says it opens. */
  button {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: var(--space-3);
    width: 100%;
    padding: var(--space-3) var(--space-2);
    border: 0;
    border-radius: var(--radius-md);
    background: transparent;
    box-shadow: none;
    text-align: left;
  }

  button:hover {
    background: var(--color-surface-2);
  }

  .text {
    display: grid;
    gap: 2px;
    min-width: 0;
  }

  .title {
    font-weight: 650;
  }

  .summary {
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }

  .done {
    display: inline-flex;
    align-items: center;
    gap: var(--space-1);
    margin-top: var(--space-1);
    font-size: var(--font-size-sm);
    color: var(--color-success);
    font-weight: 650;
  }

  .chevron {
    color: var(--color-text-muted);
    transition: transform var(--duration-fast) var(--ease-out);
  }

  button:hover .chevron {
    color: var(--color-accent);
    transform: translateX(2px);
  }
  .topic-description {
    margin: 0 0 var(--space-2);
    color: var(--color-text-muted);
  }
</style>
