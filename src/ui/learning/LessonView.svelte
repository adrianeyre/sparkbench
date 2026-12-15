<!--
  One Lesson (#57): Overview, Components, Circuit and Maths tabs (the ARIA tabs
  pattern), optional "Go deeper" sections collapsed by default, and a live
  Circuit to Run, change and copy to the Bench.
-->
<script lang="ts">
  import Dropdown from '../Dropdown.svelte';
  import { onDestroy } from 'svelte';
  import type { Lesson } from '../../learning/content/types';
  import type { Sections } from '../../learning/content/markdown';
  import { builtInDefinitions } from '../../model/definitions';
  import { createHistory } from '../../model/commands/history';
  import { createCircuitStore } from '../../model/store';
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import { CONTENT_STEPS } from '../loading/steps';
  import { editor } from '../editor.svelte';
  import { currentLocale } from '../i18n';
  import { componentName } from '../labels';
  import { router } from '../router.svelte';
  import { CircuitState } from '../circuit-state.svelte';
  import SettingsPanel from '../settings/SettingsPanel.svelte';
  import { SimulationClient } from '../simulation/client';
  import { RunController } from '../simulation/run-controller.svelte';
  import { hasRun } from '../simulation/run-machine';
  import RunToolbar from '../simulation/RunToolbar.svelte';
  import FaultPanel from '../simulation/FaultPanel.svelte';
  import { SimulationState } from '../simulation/simulation-state.svelte';
  import EmbeddedBench from './EmbeddedBench.svelte';
  import { pinCalloutsView } from '../bench/pin-callouts.svelte';
  import Markdown from './Markdown.svelte';
  import MainsSafetyNote from '../safety/MainsSafetyNote.svelte';
  import { mathsContext } from './maths-context';
  import { fillTemplates } from '../../learning/markdown/templates';
  import { missionState } from './mission.svelte';
  import { progress } from './progress.svelte';
  import { swapComponent, swapOptions } from './swap';
  import { findEntry, localised } from '../../learning/content/entries';
  import type { ContentRef } from '../../learning/content/types';
  import { unlockState } from '../../learning/progress/record';

  interface Props {
    id: string;
    onClose: () => void;
  }
  let { id, onClose }: Props = $props();

  const TABS = ['overview', 'components', 'circuit', 'maths'] as const;
  type Tab = (typeof TABS)[number];
  const tabNames: Record<Tab, () => string> = {
    overview: m['lesson.tab.overview'],
    components: m['lesson.tab.components'],
    circuit: m['lesson.tab.circuit'],
    maths: m['lesson.tab.maths'],
  };

  let lesson = $state.raw<Lesson | null>(null);
  let text = $state.raw<Sections>({});
  let failed = $state(false);
  let tab = $state<Tab>('overview');
  let circuitShown = $state(false);
  let session = $state.raw<{
    store: ReturnType<typeof createCircuitStore>;
    history: ReturnType<typeof createHistory>;
    editor: CircuitState;
    simulation: SimulationState;
    run: RunController;
  } | null>(null);
  let circuit = $state.raw<Lesson['circuit'] | null>(null);
  let tabButtons: HTMLButtonElement[] = $state([]);
  let heading = $state<HTMLElement | null>(null);

  /** Which of CONTENT_STEPS the content is on while it loads. */
  let loadStep = $state(1);

  $effect(() => {
    let cancelled = false;
    loadStep = 1;
    void import('../../learning/content/loader')
      .then(({ loadContent }) => {
        loadStep = 2;
        return loadContent('lessons', id, currentLocale());
      })
      .then((loaded) => {
        if (cancelled) return;
        lesson = loaded.item;
        text = loaded.text;
        const store = createCircuitStore(loaded.item.circuit);
        const history = createHistory(store);
        const lessonEditor = new CircuitState(store, history);
        const simulation = new SimulationState(new SimulationClient());
        const run = new RunController(lessonEditor, simulation, builtInDefinitions);
        circuit = store.get();
        store.subscribe((c) => (circuit = c));
        session = { store, history, editor: lessonEditor, simulation, run };
        queueMicrotask(() => heading?.focus());
      })
      .catch(() => {
        if (!cancelled) failed = true;
      });
    return () => {
      cancelled = true;
    };
  });

  onDestroy(() => session?.run.dispose());

  $effect(() => {
    if (tab === 'circuit') circuitShown = true;
  });

  /** The Lesson Run's latest values for its Bench's LEDs, or null without a Run. */
  function liveValues() {
    return session && hasRun(session.run.state) ? session.simulation.client.state.latest : null;
  }

  const onLessonBench = (target: HTMLElement) =>
    target.closest('[data-embedded-bench="lesson"]') !== null;

  function select(next: Tab, focus = false) {
    tab = next;
    if (focus) tabButtons[TABS.indexOf(next)]?.focus();
  }

  function onTabKeydown(event: KeyboardEvent) {
    const index = TABS.indexOf(tab);
    const next =
      event.key === 'ArrowRight'
        ? (index + 1) % TABS.length
        : event.key === 'ArrowLeft'
          ? (index - 1 + TABS.length) % TABS.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? TABS.length - 1
              : null;
    if (next === null) return;
    event.preventDefault();
    select(TABS[next]!, true);
  }

  function openOnBench() {
    if (!session) return;
    missionState.leave();
    editor.apply({ type: 'replaceCircuit', circuit: session.store.get() });
    router.go('bench');
  }

  /** Swaps a part for another that fits the same Holes (one undoable step). */
  function swap(componentId: string, definitionId: string) {
    if (!session) return;
    session.history.apply({
      type: 'replaceCircuit',
      circuit: swapComponent(session.store.get(), componentId, definitionId, builtInDefinitions),
    });
  }

  const deeper = $derived(lesson?.deeper ?? []);

  /** Whether this Lesson's Maths uses live values from a Run, not only Settings (#96). */
  const mathsUsesRun = $derived(/\{\{[^}]*[VIP]\(/.test(text.maths ?? ''));
  const mathsRunning = $derived(session !== null && hasRun(session.run.state));
  /** The Maths section with its `{{ … }}` templates filled from the Lesson's Circuit and Run. */
  const maths = $derived.by(() => {
    const source = text.maths ?? '';
    if (!session || !circuit) return source;
    const values = mathsRunning ? session.simulation.view.latest : null;
    return fillTemplates(source, mathsContext(circuit, builtInDefinitions, values));
  });

  /** Missions and Quizzes linked from this Lesson (#89), with their titles. */
  const related = $derived(
    (lesson?.related ?? []).flatMap((ref) => {
      const [kind, itemId] = ref.split('/') as ['missions' | 'quizzes', string];
      const entry = findEntry(kind, itemId);
      if (!entry) return [];
      const title = localised(entry.titles, currentLocale());
      const locked = kind === 'missions' && !unlockState(entry, progress.record).unlocked;
      return [{ ref, kind, id: itemId, title, locked }];
    }),
  );
  const relatedText = {
    missions: m['lesson.related.mission'],
    quizzes: m['lesson.related.quiz'],
  };

  /** Opens a linked Mission on the Bench (or the Missions list if it's still locked). */
  async function openRelated(link: { ref: ContentRef; kind: string; id: string; locked: boolean }) {
    if (link.kind === 'missions' && !link.locked) {
      await missionState.start(link.id);
      return;
    }
    router.go(link.kind === 'quizzes' ? 'quiz' : 'missions');
  }
</script>

<article class="lesson" aria-labelledby="lesson-title" data-testid="lesson-view">
  <button type="button" class="back" onclick={onClose}>{m['lesson.back']()}</button>
  {#if failed}
    <p role="alert">{m['learning.loadFailed']()}</p>
  {:else if !lesson}
    <LoadingIndicator
      title={m['loading.lesson']()}
      detail={CONTENT_STEPS[loadStep - 1]?.()}
      step={loadStep}
      steps={CONTENT_STEPS.length}
    />
  {:else}
    <h1 id="lesson-title" tabindex="-1" bind:this={heading}>{text.title}</h1>
    <p class="summary">{text.summary}</p>
    {#if lesson.topic === 'household-wiring'}
      <MainsSafetyNote testid="lesson-safety" />
    {/if}

    <div class="tabs" role="tablist" aria-label={m['lesson.tabs']()}>
      {#each TABS as t, i (t)}
        <button
          type="button"
          role="tab"
          id="lesson-tab-{t}"
          aria-selected={tab === t}
          aria-controls="lesson-panel-{t}"
          tabindex={tab === t ? 0 : -1}
          bind:this={tabButtons[i]}
          onclick={() => select(t)}
          onkeydown={onTabKeydown}
        >
          {tabNames[t]()}
        </button>
      {/each}
    </div>

    {#each TABS as t (t)}
      <div
        class="panel"
        role="tabpanel"
        id="lesson-panel-{t}"
        aria-labelledby="lesson-tab-{t}"
        tabindex="0"
        hidden={tab !== t}
      >
        {#if t === 'circuit'}
          <Markdown source={text.circuit ?? ''} headingLevel={3} />
          {#if circuitShown && session && circuit}
            <RunToolbar
              run={session.run}
              simulation={session.simulation}
              label={m['lesson.runControls']()}
              isBench={onLessonBench}
            />
            <div data-testid="lesson-faults">
              <FaultPanel
                simulation={session.simulation}
                {circuit}
                idPrefix="lesson-faults"
                headingLevel={3}
              />
            </div>
            <EmbeddedBench
              name="lesson"
              store={session.store}
              history={session.history}
              label={m['lesson.benchLabel']({ title: text.title ?? '' })}
              {liveValues}
              camera={{ target: { x: -55, y: 8, z: -18 }, azimuth: 0, polar: 40, distance: 120 }}
              pinCalloutsFor={lesson.pinCallouts || pinCalloutsView.chosen ? circuit : null}
            />
            <h2 class="settings-heading">{m['lesson.settings']()}</h2>
            <ul class="settings">
              {#each circuit.components as component (component.id)}
                {@const options = swapOptions(component.definitionId, builtInDefinitions)}
                {@const definition = builtInDefinitions.component(component.definitionId)}
                <li data-lesson-component={component.id}>
                  <h3>{componentName(component.definitionId)}</h3>
                  {#if options.length > 0}
                    <label class="swap">
                      {m['lesson.swap']()}
                      <Dropdown
                        data-swap={component.id}
                        value={component.definitionId}
                        options={[
                          component.definitionId,
                          ...options.map((option) => option.id),
                        ].map((id) => ({ value: id, label: componentName(id) }))}
                        onchange={(value) => swap(component.id, value)}
                      />
                    </label>
                  {/if}
                  {#if definition}
                    <SettingsPanel
                      {component}
                      {definition}
                      editor={session.editor}
                      run={session.run}
                      headingLevel={4}
                    />
                  {/if}
                </li>
              {/each}
            </ul>
            <button type="button" class="primary" data-testid="open-on-bench" onclick={openOnBench}>
              {m['lesson.openOnBench']()}
            </button>
          {/if}
        {:else if t === 'maths'}
          {#if mathsUsesRun}
            <p class="maths-note" data-testid="maths-note">
              {mathsRunning ? m['lesson.maths.live']() : m['lesson.maths.pressRun']()}
            </p>
          {/if}
          <div data-testid="lesson-maths">
            <Markdown source={maths} headingLevel={3} />
          </div>
        {:else}
          <Markdown source={text[t] ?? ''} headingLevel={3} />
        {/if}
      </div>
    {/each}

    {#if deeper.length > 0}
      <section class="deeper" aria-labelledby="deeper-heading">
        <h2 id="deeper-heading">{m['lesson.goDeeper']()}</h2>
        {#each deeper as d (d)}
          <details data-testid="go-deeper">
            <summary>{m['lesson.goDeeperShow']()}</summary>
            <Markdown source={text[`deeper:${d}`] ?? ''} headingLevel={3} />
          </details>
        {/each}
      </section>
    {/if}

    {#if related.length > 0}
      <section class="related" aria-labelledby="related-heading" data-testid="lesson-related">
        <h2 id="related-heading">{m['lesson.related']()}</h2>
        <ul>
          {#each related as link (link.ref)}
            <li>
              <button type="button" data-related={link.ref} onclick={() => void openRelated(link)}>
                {relatedText[link.kind]({ title: link.title })}
              </button>
              {#if link.locked}
                <span class="locked">{m['lesson.related.locked']()}</span>
              {/if}
            </li>
          {/each}
        </ul>
      </section>
    {/if}

    <div class="finish">
      {#if progress.isCompleted(`lessons/${id}`)}
        <p class="done" role="status">{m['learning.completed']()}</p>
      {:else}
        <button
          type="button"
          onclick={() => void progress.complete('lessons', id, { score: 1, exam: false })}
        >
          {m['lesson.markDone']()}
        </button>
      {/if}
    </div>
  {/if}
</article>

<style>
  .lesson {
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

  .summary {
    margin: 0;
    color: var(--color-text-muted);
  }

  .maths-note {
    margin: 0 0 var(--space-2);
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  .tabs {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    border-bottom: 1px solid var(--color-border);
  }

  [role='tab'] {
    min-height: var(--size-target);
    padding: var(--space-2) var(--space-3);
    border: 1px solid transparent;
    border-bottom: 3px solid transparent;
    border-radius: var(--radius-md) var(--radius-md) 0 0;
    background: none;
    box-shadow: none;
    font-weight: 600;
    color: var(--color-text-muted);
  }

  [role='tab'][aria-selected='true'] {
    border-bottom-color: var(--color-accent);
    color: var(--color-text);
  }

  .panel {
    display: grid;
    gap: var(--space-3);
  }

  .panel[hidden] {
    display: none;
  }

  .swap {
    display: grid;
    gap: var(--space-1);
    margin-bottom: var(--space-2);
    font-weight: 600;
  }

  .settings-heading {
    margin: var(--space-2) 0 0;
    font-size: var(--font-size-lg);
  }

  .settings {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(12rem, 1fr));
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .settings h3 {
    margin: 0 0 var(--space-1);
    font-size: var(--font-size-md);
  }

  .related h2 {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-lg);
  }

  .related ul {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .related li {
    display: grid;
    gap: var(--space-1);
  }

  .locked {
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  .deeper h2 {
    margin: 0 0 var(--space-2);
    font-size: var(--font-size-lg);
  }

  details {
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
  }

  summary {
    cursor: pointer;
    font-weight: 600;
    /* At least the target size (WCAG 2.5.8; 44 px on touch), with the text centred. */
    box-sizing: border-box;
    min-height: var(--size-target);
    padding-block: max(0px, calc((var(--size-target) - 1lh) / 2));
  }

  .primary {
    justify-self: start;
  }

  .done {
    margin: 0;
    color: var(--color-success);
    font-weight: 600;
  }
</style>
