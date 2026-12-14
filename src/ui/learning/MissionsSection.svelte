<!--
  The Mission list (#48, #51): Missions in order, locked ones marked with the
  reason, per-topic counters, badges, the practice/exam switch (#52) and Reset
  progress (with confirmation).
-->
<script lang="ts">
  import MissionsIllustration from '../illustrations/MissionsIllustration.svelte';
  import { findEntry, listContent, localised } from '../../learning/content/entries';
  import { TOPICS, type ContentKind, type ContentRef } from '../../learning/content/types';
  import { topicCounts, unlockState } from '../../learning/progress/record';
  import { m } from '../../paraglide/messages.js';
  import { currentLocale } from '../i18n';
  import { missionState } from './mission.svelte';
  import { progress } from './progress.svelte';
  import { TOPIC_NAMES } from './topicText';
  import TopicAccordion from './TopicAccordion.svelte';
  import MissionSheet from '../teacher/MissionSheet.svelte';
  import { missionSheet } from '../teacher/teacher.svelte';

  const missions = listContent('missions');
  const badges = listContent('badges');
  const language = currentLocale();
  const counts = $derived(topicCounts(missions, progress.record, 'missions'));
  // Topics in course order, each an accordion section (ADR-0060).
  const topics = TOPICS.filter((t) => missions.some((mi) => mi.topic === t));
  let dialog = $state<HTMLDialogElement | null>(null);
  let starting = $state<string | null>(null);
  let failed = $state(false);

  $effect(() => {
    void progress.ready();
  });

  function titleOf(ref: ContentRef): string {
    const [kind, id] = ref.split('/') as [ContentKind, string];
    const entry = findEntry(kind, id);
    return entry ? localised(entry.titles, language) : ref;
  }

  async function start(id: string) {
    starting = id;
    failed = false;
    try {
      await missionState.start(id);
    } catch {
      failed = true;
    } finally {
      starting = null;
    }
  }

  async function confirmReset() {
    await progress.reset();
    dialog?.close();
  }
</script>

<section class="missions page" aria-labelledby="missions-heading">
  <header class="page-header has-illustration">
    <div class="hero-copy">
      <h1 id="missions-heading">{m['missions.title']()}</h1>
      <p class="intro">{m['missions.intro']()}</p>
    </div>
    <MissionsIllustration />
  </header>

  {#if failed}
    <p role="alert">{m['learning.loadFailed']()}</p>
  {/if}

  <div class="topics">
    {#each topics as topic, index (topic)}
      {@const c = counts.get(topic!)}
      <TopicAccordion
        group="missions.topics"
        topic={topic!}
        name={TOPIC_NAMES[topic!]()}
        done={c?.done ?? 0}
        total={c?.total ?? 0}
        counter={m['missions.counter']({
          done: c?.done ?? 0,
          total: c?.total ?? 0,
          topic: TOPIC_NAMES[topic!](),
        })}
        counterId="mission-counter"
        openByDefault={index === 0}
      >
        <ol class="list">
          <!-- Numbered within the topic, so each topic's first Mission is 1. -->
          {#each missions.filter((mi) => mi.topic === topic) as mission, i (mission.id)}
            {@const lock = unlockState(mission, progress.record)}
            {@const done = progress.isCompleted(`missions/${mission.id}`)}
            <li
              class="mission card"
              class:locked={!lock.unlocked}
              class:done
              data-mission={mission.id}
              data-locked={!lock.unlocked}
            >
              <span class="medallion" aria-hidden="true">
                {#if !lock.unlocked}
                  <svg class="icon-svg" viewBox="0 0 24 24">
                    <rect x="5" y="11" width="14" height="10" rx="2" /><path
                      d="M8 11V7a4 4 0 0 1 8 0v4"
                    />
                  </svg>
                {:else if done}
                  <svg class="icon-svg" viewBox="0 0 24 24">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                {:else}
                  {i + 1}
                {/if}
              </span>
              <div class="text">
                <h2>
                  <span class="visually-hidden">{m['missions.number']({ n: i + 1 })}</span>
                  {localised(mission.titles, language)}
                </h2>
                <p>{localised(mission.summaries, language)}</p>
                {#if !lock.unlocked}
                  <p class="lock" data-testid="mission-lock">
                    {m['missions.locked']({
                      items: lock.missing
                        .map((ref) => m['missions.lockedTitle']({ title: titleOf(ref) }))
                        .join(', '),
                    })}
                  </p>
                {:else if done}
                  <p class="done">{m['learning.completed']()}</p>
                {/if}
              </div>
              <div class="actions">
                <button
                  type="button"
                  class="start"
                  class:primary={lock.unlocked}
                  data-testid="mission-start"
                  disabled={!lock.unlocked || starting !== null}
                  onclick={() => start(mission.id)}
                >
                  {done ? m['missions.again']() : m['missions.start']()}
                  <span class="visually-hidden">{localised(mission.titles, language)}</span>
                </button>
                <button
                  type="button"
                  class="sheet-button"
                  data-testid="mission-sheet-open"
                  onclick={() => missionSheet.open(mission.id)}
                >
                  {m['teacher.sheet.open']()}
                  <span class="visually-hidden">{localised(mission.titles, language)}</span>
                </button>
              </div>
            </li>
          {/each}
        </ol>
      </TopicAccordion>
    {/each}
  </div>

  {#if missionSheet.id}
    <MissionSheet id={missionSheet.id} onclose={() => missionSheet.close()} />
  {/if}

  <h2 class="badges-heading">{m['badges.title']()}</h2>
  <ul class="badges">
    {#each badges as badge (badge.id)}
      {@const earned = progress.record.badges[badge.id] !== undefined}
      <li class="card" class:earned data-badge={badge.id} data-earned={earned}>
        <span class="name">{localised(badge.titles, language)}</span>
        <span class="description">{localised(badge.summaries, language)}</span>
        <span class="state">{earned ? m['badges.earned']() : m['badges.notYet']()}</span>
      </li>
    {/each}
  </ul>

  <button type="button" class="reset" onclick={() => dialog?.showModal()}>
    {m['progress.reset']()}
  </button>
  <dialog bind:this={dialog} aria-labelledby="reset-title" aria-describedby="reset-body">
    <h2 id="reset-title">{m['progress.resetTitle']()}</h2>
    <p id="reset-body">{m['progress.resetBody']()}</p>
    <div class="dialog-actions">
      <button type="button" onclick={() => dialog?.close()}>{m['progress.cancel']()}</button>
      <button type="button" class="danger" onclick={confirmReset}>
        {m['progress.confirmReset']()}
      </button>
    </div>
  </dialog>
</section>

<style>
  .topics {
    display: grid;
    gap: var(--space-3);
    margin-bottom: var(--space-5);
  }

  .badges,
  .list {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .list {
    display: grid;
    gap: var(--space-3);
  }

  .mission {
    display: grid;
    grid-template-columns: auto 1fr auto;
    align-items: center;
    gap: var(--space-3) var(--space-4);
    padding: var(--space-4);
    transition:
      border-color var(--duration-fast) var(--ease-out),
      box-shadow var(--duration-fast) var(--ease-out);
  }

  .mission:not(.locked):hover {
    border-color: var(--color-border-strong);
    box-shadow: var(--shadow-sm);
  }

  /* Locked: a dashed edge and a padlock, never colour alone. */
  .mission.locked {
    border-style: dashed;
    background: transparent;
    box-shadow: none;
  }

  /* The Mission's number, or a tick once done, or a padlock while locked. */
  .medallion {
    display: grid;
    place-items: center;
    width: 2.75rem;
    height: 2.75rem;
    border-radius: 50%;
    background: var(--color-accent-soft);
    color: var(--color-accent);
    font-size: var(--font-size-lg);
    font-weight: 750;
    font-variant-numeric: tabular-nums;
  }

  .done .medallion {
    background: var(--color-success);
    color: var(--color-surface);
  }

  .locked .medallion {
    background: var(--color-surface-2);
    color: var(--color-text-muted);
  }

  .text {
    min-width: 0;
  }

  h2 {
    margin: 0 0 var(--space-1);
    font-size: var(--font-size-lg);
  }

  .text p {
    margin: 0;
    color: var(--color-text-muted);
  }

  .text .lock,
  .text .done {
    margin-top: var(--space-2);
    font-size: var(--font-size-sm);
    font-weight: 600;
  }

  .text .lock {
    color: var(--color-text);
  }

  .text .done {
    color: var(--color-success);
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--space-2);
  }

  .actions button {
    min-height: max(40px, var(--size-target));
    padding-inline: var(--space-4);
    font-size: var(--font-size-md);
  }

  @media (max-width: 600px) {
    .mission {
      grid-template-columns: auto 1fr;
      align-items: start;
    }

    .actions {
      grid-column: 1 / -1;
      justify-content: stretch;
    }

    .actions button {
      flex: 1;
    }
  }

  .badges-heading {
    margin: var(--space-7) 0 var(--space-3);
    font-size: var(--font-size-xl);
  }

  .badges {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(14rem, 1fr));
    gap: var(--space-3);
  }

  .badges li {
    display: grid;
    gap: var(--space-1);
    padding: var(--space-3) var(--space-4);
    border-style: dashed;
    box-shadow: none;
  }

  .badges li.earned {
    border-style: solid;
    border-color: var(--color-success);
    box-shadow: inset 4px 0 0 var(--color-success);
  }

  .name {
    font-weight: 700;
  }

  .description,
  .state {
    font-size: var(--font-size-sm);
    color: var(--color-text-muted);
  }

  .earned .state {
    color: var(--color-success);
    font-weight: 600;
  }

  .reset {
    justify-self: start;
    margin-top: var(--space-6);
  }

  dialog {
    max-width: 28rem;
    padding: var(--space-5);
  }

  .dialog-actions {
    display: flex;
    justify-content: flex-end;
    gap: var(--space-2);
  }
</style>
