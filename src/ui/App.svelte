<script lang="ts">
  import { MediaQuery } from 'svelte/reactivity';
  import { onMount, untrack } from 'svelte';
  import { m } from '../paraglide/messages.js';
  import LoadingIndicator from './loading/LoadingIndicator.svelte';
  import CircuitToolbar from './CircuitToolbar.svelte';
  import { usesFieldBus } from './code/field-bus';
  import CircuitSummary from './shell/CircuitSummary.svelte';
  import { startEmbed, startUp } from './circuitActions.svelte';
  import { openMissionLink } from './teacher/teacher.svelte';
  import { editor } from './editor.svelte';
  import Shell from './shell/Shell.svelte';
  import NavBar from './shell/NavBar.svelte';
  import PropertiesPanel from './shell/PropertiesPanel.svelte';
  import BenchSection from './bench/BenchSection.svelte';
  import CameraToolbar from './bench/CameraToolbar.svelte';
  import CaptureToolbar from './bench/CaptureToolbar.svelte';
  import FullScreenToggle from './bench/FullScreenToggle.svelte';
  import BenchSounds from './audio/BenchSounds.svelte';
  import { fullScreen } from './bench/fullscreen.svelte';
  import EmbedToolbar from './EmbedToolbar.svelte';
  import OfflineIndicator from './pwa/OfflineIndicator.svelte';
  import UpdatePrompt from './pwa/UpdatePrompt.svelte';
  import { pwa } from './pwa/pwa.svelte';
  import EditToolbar from './bench/EditToolbar.svelte';
  import StatusBar from './bench/StatusBar.svelte';
  import PartsDrawer from './drawer/PartsDrawer.svelte';
  import BenchModes from './bench/BenchModes.svelte';
  import ViewToggle from './bench/ViewToggle.svelte';
  import { bench as benchState } from './bench/benchState.svelte';
  import ChallengePanel from './challenges/ChallengePanel.svelte';
  import AssemblyPanel from './assembly/AssemblyPanel.svelte';
  import { assembly } from './assembly/assembly.svelte';
  import ViewToggles from './bench/ViewToggles.svelte';
  import ViewDock from './bench/ViewDock.svelte';
  import AssistBar from './bench/AssistBar.svelte';
  import DiagnosticsPanel from './diagnostics/DiagnosticsPanel.svelte';
  import { diagnostics } from './diagnostics/diagnostics.svelte';
  import { learningMode } from './learning/mode.svelte';
  import ExplainCard from './explain/ExplainCard.svelte';
  import { explainValues } from './explain/explain-values';
  import MultimeterPanel from './instruments/MultimeterPanel.svelte';
  import OscilloscopePanel from './instruments/OscilloscopePanel.svelte';
  import GraphsPanel from './instruments/GraphsPanel.svelte';
  import { componentName } from './labels';
  import {
    challenges,
    graphs,
    logic,
    meter,
    modes,
    programCheck,
    run,
    runOutput,
    runCheck,
    scope,
    selection,
    serial,
    simulation,
    views,
  } from './session.svelte';
  import FaultPanel from './simulation/FaultPanel.svelte';
  import RunStatus from './simulation/RunStatus.svelte';
  import RunToolbar from './simulation/RunToolbar.svelte';
  import RunReadout from './simulation/RunReadout.svelte';
  import { hasRun } from './simulation/run-machine';
  import { definitions, deriveNetlist, RADIO_MODULE_IDS } from '../model';
  import ConnectionCheck from './simulation/ConnectionCheck.svelte';
  import MissionPanel from './learning/MissionPanel.svelte';
  import ProgramCheckNotice from './code/ProgramCheckNotice.svelte';
  import { missionState } from './learning/mission.svelte';
  import Toasts from './Toasts.svelte';
  import ShieldDeleteDialog from './shields/ShieldDeleteDialog.svelte';
  import Tooltip from './Tooltip.svelte';
  import SiteFooter from './footer/SiteFooter.svelte';
  import { usePageTitle } from './page-title.svelte';
  import StartCard from './bench/StartCard.svelte';
  import Tour from './tour/Tour.svelte';
  import { tour } from './tour/tour-state.svelte';
  import { layoutFlags, type LayoutFlags } from './layout';
  import { rememberLayout } from './remember-layout.svelte';
  import ToolSlot from './shell/ToolSlot.svelte';
  import { router } from './router.svelte';
  import { currentLocale } from './i18n';
  import { robotChassisIds } from './arena/robots';

  interface Props {
    /** Base layout; the Embed view (#119) passes a cut-down set. */
    layout?: LayoutFlags;
    /** The Embed view (#119): read-only Bench, Run/Reset and Remix, no auto-save or tour. */
    embed?: boolean;
  }
  let { layout = layoutFlags(), embed = false }: Props = $props();
  // The main app puts its panels back as they were left (ADR-0060); an embed never does.
  if (!untrack(() => embed)) rememberLayout();

  const onBench = $derived(embed || router.section === 'bench');
  /** The same width the Shell turns the drawer and panel into sheets at. */
  const wide = new MediaQuery('(min-width: 768px)');
  const cameraDocked = $derived(wide.current);
  /** Full-screen Bench mode (#112) hides everything but the toolbars and the Bench. */
  const full = $derived(fullScreen.active && onBench);
  const flags = $derived<LayoutFlags>({
    ...layout,
    nav: layout.nav && !full,
    drawer: layout.drawer && onBench && !full,
    panel: layout.panel && onBench && !full,
    toolbar: layout.toolbar && onBench,
    statusbar: layout.statusbar && onBench,
    mission: layout.mission && onBench && !full && missionState.active !== null,
    // ADR-0116: content pages end with it, and the Bench has it pinned on wide screens only
    // (on a phone's Bench its links are in the Help menu).
    footer: layout.footer && !full && (!onBench || wide.current),
  });

  // Each section has its own title (WCAG 2.4.2), the same as its pre-rendered HTML (ADR-0039).
  usePageTitle(() => (embed ? 'embed' : router.section));

  /** Embed start-up result: null while loading, false if the link held no Circuit. */
  let embedLoaded = $state<boolean | null>(null);

  // Learning sections load on demand, keeping them out of the first download (#46).
  const sections = {
    missions: () => import('./learning/MissionsSection.svelte'),
    lessons: () => import('./learning/LessonsSection.svelte'),
    quiz: () => import('./learning/QuizSection.svelte'),
    library: () => import('./library/LibrarySection.svelte'),
    settings: () => import('./settings/SettingsSection.svelte'),
  };
  /** Each section's name, for its loading message. */
  const sectionNames = {
    missions: m['app.nav.missions'],
    lessons: m['app.nav.lessons'],
    quiz: m['app.nav.quiz'],
    library: m['app.nav.library'],
    settings: m['app.nav.settings'],
  };

  onMount(() => {
    if (embed) {
      // The Embed view shows only the linked Circuit and never touches the auto-save (#119).
      void startEmbed(editor).then((ok) => (embedLoaded = ok));
    } else {
      // A `#c=…` share link opens once, at start-up (#45); otherwise the auto-save (#43).
      // Then a `#mission=…` link (#118) opens its Mission at Step 1.
      void startUp(editor).then(() => openMissionLink());
    }
    // Offline support and the update prompt (#108).
    void pwa.start();
    // Hooks for end-to-end tests (loading test Circuits, reading live values).
    if (new URLSearchParams(location.search).has('test-hooks')) {
      void import('./simulation/test-hooks').then(({ installTestHooks }) =>
        installTestHooks(editor, simulation, run),
      );
    }
  });

  const nameOf = (id: string) => {
    const component = editor.circuit.components.find((c) => c.id === id);
    return component ? (component.label ?? componentName(component.definitionId)) : id;
  };

  /** The Explain card's Component, its live values and its damage Faults. */
  const explained = $derived.by(() => {
    if (!modes.explain || !modes.explainCardOpen || !selection.componentId) return null;
    const component = editor.circuit.components.find((c) => c.id === selection.componentId);
    const definition = component && definitions.component(component.definitionId);
    if (!component || !definition) return null;
    // Exam mode (#120) hides live values: the learner works them out.
    const latest = hasRun(run.state) && !learningMode.exam ? simulation.view.latest : null;
    return {
      component,
      definition,
      examHidden: learningMode.exam,
      values: latest
        ? explainValues(component, definition, deriveNetlist(editor.circuit, definitions), latest)
        : null,
      faults: simulation.view.faults.filter(
        (f) => f.severity === 'damage' && f.components.includes(component.id),
      ),
    };
  });

  function selectFromList(id: string) {
    selection.select(id);
    if (modes.explain) {
      modes.explainCardOpen = true;
      modes.explainFromKeyboard = true;
    }
  }

  function closeExplain() {
    modes.explainCardOpen = false;
    if (modes.explainFromKeyboard) benchState.controller?.canvas.focus();
  }

  /** The selected microcontroller Board, whose code editor shows in the panel (#100). */
  const codeBoard = $derived.by(() => {
    if (embed || !selection.componentId) return null;
    const component = editor.circuit.components.find((c) => c.id === selection.componentId);
    const definition = component && definitions.component(component.definitionId);
    return component && definition?.program ? { component, definition } : null;
  });
  /** The selected Board's running line during a Run, for the Flow chart (#189, ADR-0070). */
  const codeRunning = $derived.by(() => {
    if (!codeBoard || !hasRun(run.state)) return null;
    const state = simulation.view.latest?.digital?.[codeBoard.component.id];
    const line = state?.line;
    const entryLine = state?.entryLine;
    // The files they are in (ADR-0083), by their place in the Program.
    const file = typeof state?.file === 'number' ? state.file : 0;
    const entryFile = typeof state?.entryFile === 'number' ? state.entryFile : 0;
    return typeof line === 'number' && typeof entryLine === 'number'
      ? { line, entryLine, file, entryFile }
      : null;
  });
  const hasBoard = $derived(
    editor.circuit.components.some((c) => definitions.component(c.definitionId)?.program),
  );
  /** The Network monitor is for Wi-Fi boards (#179), and RS-485 and CAN frames (#270). */
  const hasWifi = $derived(
    editor.circuit.components.some((c) => definitions.component(c.definitionId)?.board?.wifi),
  );
  const hasFieldBus = $derived(
    editor.circuit.components.some((c) => usesFieldBus(definitions.component(c.definitionId))) ||
      runOutput.frames.length > 0,
  );

  /** #279: the pretend computer is for native-USB boards. */
  const usbHidBoards = $derived(
    editor.circuit.components.filter((c) => definitions.component(c.definitionId)?.board?.usbHid),
  );

  /** The SD card panel is for microSD card modules (#248). */
  const hasSdCard = $derived(
    editor.circuit.components.some((c) => c.definitionId === 'microsd-module'),
  );

  /** The Network monitor also lists the Radio link's messages (#223). */
  const hasRadio = $derived(
    editor.circuit.components.some((c) => RADIO_MODULE_IDS.includes(c.definitionId)),
  );

  /** The Arena is offered only while the Circuit has a Robot chassis (#208). */
  const hasRobot = $derived(robotChassisIds(editor.circuit, definitions).length > 0);
  $effect(() => {
    if (views.view === 'arena' && !hasRobot && !embed) views.view = 'bench';
  });
  let arenaVisited = $state(false);
  $effect(() => {
    if (onBench && views.view === 'arena' && hasRobot) {
      arenaVisited = true;
      views.arenaOpened = true;
    }
  });

  const benchBusy = $derived.by(() => {
    const status = benchState.status;
    return Boolean(
      status &&
      (status.placement || status.wiring || status.probe || status.pinMove || status.focus),
    );
  });
  /** "Hide this tip" on the empty Bench's start card: until the page is next opened (ADR-0116). */
  let startCardHidden = $state(false);
  /**
   * The start card shows on an empty Bench, once the tour (if any) is over, while no Mission is
   * open and nothing is being placed.
   */
  const showStartCard = $derived(
    !embed &&
      onBench &&
      !full &&
      !startCardHidden &&
      views.view === 'bench' &&
      editor.circuit.components.length === 0 &&
      missionState.active === null &&
      !assembly.active &&
      tour.index === null &&
      // Once the Bench is in use (placing, wiring, probing, the keyboard's Hole cursor), the card
      // has done its job, and it would hide where things go.
      !benchBusy,
  );

  /** The Bench stays mounted once opened so its camera and scene survive section changes. */
  let benchVisited = $state(false);
  $effect(() => {
    if (onBench) benchVisited = true;
  });

  // The first-run tour (#61) starts on the first visit to the Bench, unless a Mission is open.
  $effect(() => {
    if (onBench && !embed && !missionState.active) tour.startIfFirstRun();
  });
</script>

<Shell {flags} page={onBench ? null : router.section}>
  {#snippet nav()}
    <NavBar />
  {/snippet}
  {#snippet drawer()}
    <PartsDrawer />
  {/snippet}
  {#snippet toolbar()}
    <div class="toolbar-area">
      <div class="toolbars" data-fullscreen={full ? 'true' : undefined}>
        <!-- Row one: Run the Circuit, see how it's going, and pick a view of it. -->
        <div class="bar bar-run">
          <div class="run-tools">
            <RunToolbar {run} {simulation} readout={false} />
            <CaptureToolbar {run} />
            <FullScreenToggle />
          </div>
          {#if !embed}
            <ViewToggle />
          {/if}
        </div>
        {#if embed}
          <EmbedToolbar loaded={embedLoaded} />
        {:else}
          <!-- Then the tools, in clusters: build, file, measure and look. -->
          <div class="bar bar-tools">
            <EditToolbar />
            <CircuitToolbar {editor} />
            <BenchModes />
            {#if !cameraDocked}
              <ViewToggles />
            {/if}
          </div>
        {/if}
        {#if !cameraDocked}
          <CameraToolbar />
        {/if}
      </div>
      <ProgramCheckNotice check={programCheck} />
      <AssistBar />
    </div>
  {/snippet}
  {#snippet mission()}
    <MissionPanel />
  {/snippet}
  {#snippet bench()}
    {#if onBench}
      <h1 class="visually-hidden">{m.app_title()}</h1>
    {/if}
    <div class="bench-row">
      {#if onBench && flags.toolbar}
        <!-- Run checks (#37) sit in a column beside the Bench, the full height of it, so the
           Bench keeps its height instead of being pushed down. -->
        <ConnectionCheck check={runCheck} {editor} />
      {/if}
      <div class="stage">
        {#if cameraDocked && flags.toolbar && views.view === 'bench'}
          <!-- On wide screens the camera controls float over the Bench, like a map's, so the
           toolbars above it stay short. On phones they stay in the toolbar row. Before the
           Bench in the page, so Tab reaches the camera controls and then the canvas. -->
          <ViewDock>
            {#if !embed}
              <ViewToggles />
            {/if}
            <CameraToolbar docked />
          </ViewDock>
        {/if}
        {#if benchVisited}
          <BenchSection active={onBench && views.view === 'bench'} readOnly={embed} />
        {/if}
        <!-- After the Bench, so Tab reaches the 3D Bench before the card's buttons. -->
        {#if showStartCard}
          <StartCard wide={wide.current} onhide={() => (startCardHidden = true)} />
        {/if}
        {#if arenaVisited}
          <!-- The Arena (#208) loads on first use and stays mounted, like the Bench, so its
           scene survives a switch to another view and back. -->
          {#await import('./arena/ArenaView.svelte')}
            {#if onBench && views.view === 'arena'}
              <LoadingIndicator title={m['loading.named']({ name: m['view.arena']() })} />
            {/if}
          {:then { default: ArenaView }}
            <ArenaView active={onBench && views.view === 'arena'} />
          {:catch}
            {#if onBench && views.view === 'arena'}
              <p role="alert">{m['learning.loadFailed']()}</p>
            {/if}
          {/await}
        {/if}
        {#if onBench && (views.view === 'schematic' || views.view === 'pcb')}
          <div class="view" data-view={views.view}>
            {#if views.view === 'schematic'}
              {#await import('./schematic/SchematicView.svelte')}
                <LoadingIndicator title={m['loading.named']({ name: m['view.schematic']() })} />
              {:then { default: SchematicView }}
                <SchematicView {editor} {selection} {run} {simulation} explain={modes.explain} />
              {:catch}
                <p role="alert">{m['learning.loadFailed']()}</p>
              {/await}
            {:else}
              {#await import('./pcb/PcbView.svelte')}
                <LoadingIndicator title={m['loading.named']({ name: m['view.pcb']() })} />
              {:then { default: PcbView }}
                <PcbView {editor} />
              {:catch}
                <p role="alert">{m['learning.loadFailed']()}</p>
              {/await}
            {/if}
          </div>
        {/if}
        {#if onBench && views.view === 'bench' && explained}
          {#key explained.component.id}
            <ExplainCard
              component={explained.component}
              definition={explained.definition}
              values={explained.values}
              faults={explained.faults}
              examHidden={explained.examHidden}
              {nameOf}
              bounds={() =>
                benchState.controller?.componentScreenBounds(selection.componentId ?? '') ?? null}
              focusOnOpen={modes.explainFromKeyboard}
              onclose={closeExplain}
            />
          {/key}
        {/if}
        {#if embed}
          <!-- The Embed view is the Bench only. -->
        {:else if router.section !== 'bench'}
          {@const section = router.section}
          <div class="section" data-section={section}>
            <!-- Learning content loads per language: reload it when the language changes (#122). -->
            {#key currentLocale()}
              {#await sections[section]()}
                <LoadingIndicator title={m['loading.named']({ name: sectionNames[section]() })} />
              {:then { default: Section }}
                <Section />
              {:catch}
                <p role="alert">{m['learning.loadFailed']()}</p>
              {/await}
            {/key}
          </div>
        {/if}
      </div>
    </div>
  {/snippet}
  {#snippet panel()}
    {#if codeBoard}
      <ToolSlot
        id="code"
        title={m['code.heading']({
          name: codeBoard.component.label ?? componentName(codeBoard.component.definitionId),
        })}
        code
      >
        <!-- Lazy (#177): the code and Serial panels, and their words, load when first shown. -->
        {#await import('./code/CodePanel.svelte')}
          <LoadingIndicator title={m['code.loading']()} />
        {:then { default: CodePanel }}
          <CodePanel
            {editor}
            {selection}
            {serial}
            board={codeBoard.component}
            definition={codeBoard.definition}
            running={codeRunning}
            starters={missionState.active?.mission.programs?.[codeBoard.component.id]}
          />
        {:catch}
          <p role="alert">{m['learning.loadFailed']()}</p>
        {/await}
      </ToolSlot>
    {/if}
    {#if serial.open && hasBoard}
      <ToolSlot id="serial" title={m['serial.heading']()} code>
        {#await import('./code/SerialPanel.svelte')}
          <LoadingIndicator title={m['loading.named']({ name: m['serial.heading']() })} />
        {:then { default: SerialPanel }}
          <SerialPanel
            {serial}
            components={editor.circuit.components}
            onsend={(id, text) => run.serialInput(id, text)}
          />
        {:catch}
          <p role="alert">{m['learning.loadFailed']()}</p>
        {/await}
      </ToolSlot>
    {/if}
    {#if runOutput.networkOpen && (hasWifi || hasFieldBus || hasRadio)}
      <ToolSlot id="network" title={m['network.heading']()} code>
        {#await import('./code/NetworkPanel.svelte')}
          <LoadingIndicator title={m['loading.named']({ name: m['network.heading']() })} />
        {:then { default: NetworkPanel }}
          <NetworkPanel
            output={runOutput}
            components={editor.circuit.components}
            wifi={hasWifi}
            radio={hasRadio}
            onsend={(id, text) => run.serialInput(id, text)}
          />
        {:catch}
          <p role="alert">{m['learning.loadFailed']()}</p>
        {/await}
      </ToolSlot>
    {/if}
    {#if runOutput.computerOpen && usbHidBoards.length > 0}
      <ToolSlot id="computer" title={m['computer.heading']()} code>
        {#await import('./code/ComputerPanel.svelte')}
          <LoadingIndicator title={m['loading.named']({ name: m['computer.heading']() })} />
        {:then { default: ComputerPanel }}
          <ComputerPanel output={runOutput} boards={usbHidBoards} />
        {:catch}
          <p role="alert">{m['learning.loadFailed']()}</p>
        {/await}
      </ToolSlot>
    {/if}
    {#if runOutput.sdCardOpen && hasSdCard}
      <ToolSlot id="sd-card" title={m['sdCard.heading']()} code>
        {#await import('./code/SdCardPanel.svelte')}
          <LoadingIndicator title={m['loading.named']({ name: m['sdCard.heading']() })} />
        {:then { default: SdCardPanel }}
          <SdCardPanel output={runOutput} components={editor.circuit.components} />
        {:catch}
          <p role="alert">{m['learning.loadFailed']()}</p>
        {/await}
      </ToolSlot>
    {/if}
    {#if diagnostics.open}
      <ToolSlot id="diagnostics" title={m['diagnose.title']()}>
        <DiagnosticsPanel />
      </ToolSlot>
    {/if}
    {#if modes.assemblyOpen || assembly.active}
      <ToolSlot id="assembly" title={m['assembly.title']()}>
        <AssemblyPanel />
      </ToolSlot>
    {/if}
    {#if modes.challengesOpen || challenges.active}
      <ToolSlot id="challenges" title={m.challenges_heading()}>
        {#key currentLocale()}
          <ChallengePanel session={challenges} {run} />
        {/key}
      </ToolSlot>
    {/if}
    {#if meter.open}
      <ToolSlot id="meter" title={m.meter_heading()}>
        <MultimeterPanel {meter} {editor} {run} {simulation} />
      </ToolSlot>
    {/if}
    {#if scope.open}
      <ToolSlot id="scope" title={m['scope.heading']()}>
        <OscilloscopePanel {scope} {editor} {run} />
      </ToolSlot>
    {/if}
    {#if logic.open}
      <ToolSlot id="logic" title={m['logic.heading']()}>
        {#await import('./instruments/LogicAnalyserPanel.svelte')}
          <LoadingIndicator title={m['loading.named']({ name: m['logic.heading']() })} />
        {:then { default: LogicAnalyserPanel }}
          <LogicAnalyserPanel {logic} {editor} {run} />
        {:catch}
          <p role="alert">{m['learning.loadFailed']()}</p>
        {/await}
      </ToolSlot>
    {/if}
    {#if graphs.open}
      <ToolSlot id="graphs" title={m['graphs.heading']()}>
        <GraphsPanel {graphs} {editor} {selection} />
      </ToolSlot>
    {/if}
    <PropertiesPanel {editor} {selection} {run} />
    <div class="summary">
      <FaultPanel {simulation} circuit={editor.circuit} />
      <CircuitSummary
        {editor}
        onselect={selectFromList}
        selected={selection.componentId}
        selectedIds={benchState.status?.selection.components ?? []}
        onselectwire={(id) => benchState.controller?.selectWire(id)}
        selectedWire={benchState.status?.selection.wire ?? null}
      />
    </div>
  {/snippet}
  {#snippet footer()}
    <SiteFooter pinned={onBench} />
  {/snippet}
  {#snippet statusbar()}
    <div class="status">
      <RunReadout {run} {simulation} />
      <StatusBar />
      <OfflineIndicator />
      <RunStatus {simulation} />
    </div>
  {/snippet}
</Shell>
{#if !embed}
  <Tour />
{/if}
<Toasts />
<ShieldDeleteDialog />
<Tooltip />
<UpdatePrompt />
<BenchSounds />

<style>
  .toolbars {
    display: grid;
    gap: var(--space-1);
    padding: var(--space-2) var(--space-3);
    /* The Bench modes drop their labels when this row is narrow (BenchModes.svelte). */
    container: tools / inline-size;
  }

  .bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-3);
    min-width: 0;
  }

  .bar-run {
    justify-content: space-between;
  }

  /*
   * The tool clusters: quiet buttons with no outline until hovered, split by a
   * hairline, so the eye finds a cluster first and then the button in it.
   */
  .bar-tools {
    gap: var(--space-1) 0;
    padding-top: var(--space-1);
    border-top: 1px solid var(--color-border);
  }

  .bar-tools > :global(:is(.toolbar, .modes, .view)) {
    padding-inline: var(--space-2);
    border-inline-end: 1px solid var(--color-border);
  }

  .bar-tools > :global(:is(.toolbar, .modes, .view):first-child) {
    padding-inline-start: 0;
  }

  .bar-tools > :global(.view) {
    border-inline-end: 0;
  }

  .bar-tools :global(button:not([aria-pressed='true'], .primary)) {
    border-color: transparent;
    background: transparent;
    box-shadow: none;
  }

  .bar-tools :global(button:not([aria-pressed='true'], .primary):hover:not(:disabled)) {
    border-color: var(--color-border);
    background: var(--color-surface-2);
  }

  /* Status lines under a cluster (Saved, the Explain hint) take a row of their own. */
  .bar-tools > :global(:is(.messages, .hint)) {
    flex-basis: 100%;
  }

  .bar-tools > :global(.messages:not(:has(:not(:empty)))) {
    display: none;
  }

  .toolbar-area {
    position: relative;
  }

  /* The Bench, with the Run check's column (when there is one) to its left. */
  .bench-row {
    flex: 1;
    display: flex;
    min-height: 0;
    min-width: 0;
  }

  .stage {
    position: relative;
    flex: 1;
    display: flex;
    flex-direction: column;
    min-height: 0;
    min-width: 0;
  }

  /* Phones: no room for a column, so the Run check sits above the Bench. */
  @media (max-width: 767.98px) {
    .bench-row {
      flex-direction: column;
    }
  }

  /*
   * Phones (#107): the toolbars become one row that scrolls sideways, so the
   * Bench keeps most of the screen. Messages and pop-ups hang below the row.
   */
  @media (max-width: 767.98px) {
    .toolbars {
      display: flex;
      flex-wrap: nowrap;
      overflow-x: auto;
      overscroll-behavior-x: contain;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-1) var(--space-2);
    }

    .bar {
      display: contents;
    }

    .toolbars > :global(*),
    .bar > :global(*) {
      flex: none;
    }

    .toolbars :global(.toolbar),
    .toolbars :global(.controls),
    .toolbars :global(.modes),
    .toolbars :global(.run),
    .toolbars :global(.readout),
    .run-tools {
      flex-wrap: nowrap;
      white-space: nowrap;
    }

    .toolbars :global(.messages),
    .toolbars :global(.hint) {
      position: absolute;
      top: 100%;
      left: 0;
      right: 0;
      z-index: 20;
      margin: 0;
      padding: 0 var(--space-2);
      background: var(--color-surface);
      white-space: normal;
    }

    .toolbars :global(.messages:not(:has(:not(:empty)))) {
      display: none;
    }
  }

  /* Under the Bench: how the Run is going first, then what the Bench last did. */
  .status {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-1) var(--space-2);
    padding-inline-start: var(--space-3);
  }

  /*
   * Wide screens: the Run readout and the Bench's message share one row, and the
   * row always has room for two lines of message. A longer hint (starting a Wire,
   * say) then wraps inside it instead of growing the bar, so the 3D view never
   * shrinks under the pointer mid-gesture.
   */
  @media (min-width: 768px) {
    .status {
      flex-wrap: nowrap;
      min-height: calc(2lh + 2 * var(--space-1));
    }

    .status > :global(*) {
      flex: none;
    }

    .status > :global([data-testid='bench-status']) {
      flex: 1 1 auto;
      min-width: 0;
    }
  }

  .run-tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }

  .summary {
    padding: 0 var(--space-4) var(--space-4);
  }

  .view {
    height: 100%;
    min-height: 0;
  }

  /* The code editor and Serial monitor need more room than the usual panel (#100, #101). */
  @media (min-width: 768px) {
    :global(.region-panel:not(.collapsed):has([data-code-panel])) {
      width: max(var(--size-panel), min(34rem, 45vw));
    }
  }

  /* A content page: it flows, and the Shell scrolls it with the footer after it (ADR-0116). */
  .section {
    flex: 1 0 auto;
  }
</style>
