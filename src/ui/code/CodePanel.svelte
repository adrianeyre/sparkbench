<!--
  The code editor panel (#100, #102): shown while a microcontroller Board is
  selected. The CodeMirror editor itself is a lazy chunk (`CodeEditor.svelte`),
  so it never weighs on the first load. Around it: the language choice on a
  board that takes C or Python (#177), the Examples menu (C, and the Pi-style
  board's Python, #227), help with a link
  to the language's reference, the Serial monitor toggle and a Problems list
  of compile and runtime errors (each a button that jumps to its line).

  A Program can have several files (ADR-0083, #224, #255): file tabs above
  the editor show one at a time, and New file, Rename and Delete change them
  (the entry file, main.py or main.cpp, can't be renamed or deleted). Errors
  in the Problems list name their file and open it at the line.

  Two tabs (#189): Code, the editor, and Flow chart, the Program drawn as a
  chart whose running block lights up during a Run (also a lazy chunk). Copy
  and Download (#190) give the Program as a file in its language (`.ino` or
  `.py`) with a comment on what each Pin is wired to; that generator is
  loaded when it is first used.
-->
<script lang="ts">
  import Dropdown from '../Dropdown.svelte';
  import type { Component } from '../../model/circuit';
  import type { LineRange } from '../../sim/flowchart';
  import {
    defaultProgram,
    programLanguageOf,
    programLanguages,
  } from '../../model/definitions/program';
  import {
    compactProgram,
    FILE_EXTENSIONS,
    fileNameProblem,
    MAX_PROGRAM_FILES,
    newFileName,
    programFiles,
    withFileAdded,
    withFileRemoved,
    withFileRenamed,
    withFileText,
    type FileNameProblem,
  } from '../../model/definitions/program-files';
  import type { ProgramFile } from '../../model/circuit';
  import type { RunningLine } from './flowchart/running';
  import type { ComponentDefinition, ProgramLanguage } from '../../model/definitions/types';
  import type { Diagnostic } from '../../sim/mcu';
  import { m } from '../../paraglide/messages.js';
  import LoadingIndicator from '../loading/LoadingIndicator.svelte';
  import type { CircuitState } from '../circuit-state.svelte';
  import { componentName } from '../labels';
  import { currentSave } from '../saves/saves.svelte';
  import { PROGRAM_FILE_EXTENSION, programFileName } from './export/file-name';
  import type { Selection } from '../selection.svelte';
  import { toasts } from '../toast-store.svelte';
  import { diagnosticLine, diagnosticText, runtimeErrorText } from './diagnostic-text';
  import {
    EXAMPLE_BOARD_ID,
    EXAMPLE_IDS,
    EXAMPLE_TEXT,
    PI_EXAMPLE_IDS,
    ESP32_PYTHON_EXAMPLE_IDS,
    exampleById,
    exampleCircuit,
    type ExampleId,
  } from './examples';
  import { PYTHON_REFERENCE_URL, SUBSET_REFERENCE_URL } from './program-check.svelte';
  import type { SerialMonitor } from './serial.svelte';

  interface Props {
    editor: CircuitState;
    selection: Selection;
    serial: SerialMonitor;
    board: Component;
    /** The board's definition: its default Programs and languages. */
    definition: ComponentDefinition;
    /** During a Run: the Board's running line, and its line at the top level (setup, loop or the module). */
    running?: RunningLine | null;
    /** The open Mission’s starting Programs for this board, by language (#253). */
    starters?: { readonly c?: string; readonly python?: string } | undefined;
  }

  let {
    editor,
    selection,
    serial,
    board,
    definition,
    running = null,
    starters = undefined,
  }: Props = $props();

  const TABS = ['code', 'flow'] as const;
  type Tab = (typeof TABS)[number];
  const TAB_NAMES: Readonly<Record<Tab, () => string>> = {
    code: m['code.tabs.code'],
    flow: m['code.tabs.flow'],
  };
  let tab = $state<Tab>('code');
  const tabButtons: HTMLButtonElement[] = [];

  const language = $derived(programLanguageOf(board, definition));
  /** The Program's files, the entry file first (ADR-0083). */
  const files = $derived(programFiles(board, definition));
  /** The file shown in the editor, by name; the entry file once it has gone (a Delete or Undo). */
  let chosenFile = $state('');
  const shown = $derived(files.find((f) => f.name === chosenFile) ?? files[0]!);
  const program = $derived(shown.text);
  const languages = $derived(programLanguages(definition));
  const LANGUAGE_NAMES: Readonly<Record<ProgramLanguage, () => string>> = {
    c: m['code.language.c'],
    python: m['code.language.python'],
  };
  const name = $derived(board.label ?? componentName(board.definitionId));
  const runtimeError = $derived(serial.errors.get(board.id));
  let diagnostics = $state.raw<readonly Diagnostic[]>([]);
  let picked = $state<ExampleId>('blink');
  /**
   * The examples for this board and language: C sketches, the Pi-style board's
   * Python (#227), or the ESP32-style board's MicroPython (#226).
   */
  const exampleIds = $derived<readonly ExampleId[]>(
    language === 'c'
      ? EXAMPLE_IDS
      : definition.id === 'pi-board'
        ? PI_EXAMPLE_IDS
        : definition.id === 'esp32-board'
          ? ESP32_PYTHON_EXAMPLE_IDS
          : [],
  );
  const example = $derived<ExampleId>(
    exampleIds.includes(picked) ? picked : (exampleIds[0] ?? 'blink'),
  );
  let codeEditor = $state<{
    ready(): boolean;
    goToLine(line: number): void;
    selectLines(from: number, to: number): void;
  } | null>(null);
  const fileTabs: HTMLButtonElement[] = [];
  /** The new name being typed for the shown file, while renaming it. */
  let renaming = $state<string | null>(null);
  const renameProblem = $derived(
    renaming === null
      ? null
      : fileNameProblem(renaming, language, files, {
          except: shown.name,
          reserved: definition.board?.pythonModules ?? [],
        }),
  );
  let renameTouched = $state(false);

  /** The name of the Component a value chip affects (#251), when it is in the Circuit. */
  function chipComponentName(componentId: string): string | null {
    const component = editor.circuit.components.find((c) => c.id === componentId);
    return component ? (component.label ?? componentName(component.definitionId)) : null;
  }

  function selectTab(next: Tab, focus = false) {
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
    selectTab(TABS[next]!, true);
  }

  /**
   * Shows the Code tab and a file in it, then acts on the editor once it is
   * built: on the next frame, or, when the file changed, once its editor is.
   */
  function inEditor(file: string | undefined, act: () => void) {
    tab = 'code';
    if (file !== undefined && files.some((f) => f.name === file)) showFile(file);
    let frames = 0;
    const attempt = () => {
      if (codeEditor?.ready()) act();
      else if (frames++ < 120) requestAnimationFrame(attempt);
    };
    requestAnimationFrame(attempt);
  }

  /** A Flow chart block was chosen: show its lines selected in the editor, in its file. */
  function selectLines(lines: LineRange, file: number) {
    inEditor(files[file]?.name, () => codeEditor?.selectLines(lines.from, lines.to));
  }

  /** Errors go to the Problems list: jump to the Code tab, and the error's file, first. */
  function goToLine(line: number, file?: string) {
    inEditor(file, () => codeEditor?.goToLine(line));
  }

  // ---- Program files (ADR-0083) --------------------------------------------

  function showFile(name: string, focus = false) {
    if (name !== shown.name) renaming = null;
    chosenFile = name;
    if (focus) fileTabs[files.findIndex((f) => f.name === name)]?.focus();
  }

  function onFileKeydown(event: KeyboardEvent) {
    const index = files.findIndex((f) => f.name === shown.name);
    const last = files.length - 1;
    const next =
      event.key === 'ArrowRight'
        ? index === last
          ? 0
          : index + 1
        : event.key === 'ArrowLeft'
          ? index === 0
            ? last
            : index - 1
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? last
              : null;
    if (next === null) return;
    event.preventDefault();
    showFile(files[next]!.name, true);
  }

  /** Changes the Program's files as one undoable edit; a Program of one file is saved as its text. */
  function setFiles(next: readonly ProgramFile[]) {
    editor.apply({ type: 'setProgram', componentId: board.id, program: compactProgram(next) });
  }

  function addFile() {
    if (files.length >= MAX_PROGRAM_FILES) return;
    const name = newFileName(files, language);
    setFiles(withFileAdded(files, name));
    showFile(name);
    renaming = null;
  }

  /** Moves the keyboard into the name box as the rename form opens. */
  function focusOnOpen(input: HTMLInputElement): void {
    input.focus();
    input.select();
  }

  function startRename() {
    renaming = shown.name;
    renameTouched = false;
  }

  function finishRename(event: SubmitEvent) {
    event.preventDefault();
    renameTouched = true;
    if (renaming === null || renameProblem !== null) return;
    const to = renaming;
    if (to !== shown.name) setFiles(withFileRenamed(files, shown.name, to));
    chosenFile = to;
    renaming = null;
  }

  function deleteFile() {
    if (shown === files[0]) return;
    const name = shown.name;
    renaming = null;
    chosenFile = files[0]!.name;
    setFiles(withFileRemoved(files, name));
  }

  const PROBLEM_EXAMPLE: Readonly<Record<ProgramLanguage, string>> = {
    c: 'motor.cpp',
    python: 'mylib.py',
  };

  function problemText(problem: FileNameProblem): string {
    switch (problem) {
      case 'empty':
        return m['code.files.problem.empty']();
      case 'invalid':
        return m['code.files.problem.invalid']({ example: PROBLEM_EXAMPLE[language] });
      case 'extension':
        return m['code.files.problem.extension']({
          extensions: FILE_EXTENSIONS[language].join(', '),
        });
      case 'taken':
        return m['code.files.problem.taken']({ file: renaming ?? '' });
      case 'reserved':
        return m['code.files.problem.reserved']({ name: (renaming ?? '').replace(/\.py$/, '') });
    }
  }

  async function exported(): Promise<string> {
    const [{ programFile }, python] = await Promise.all([
      import('./export/program-file'),
      // Python's analyser brings the Python parser: only for a Python Program.
      language === 'python' ? import('./export/analyse-python') : Promise.resolve(null),
    ]);
    return programFile({
      program,
      language,
      circuit: editor.circuit,
      boardId: board.id,
      ...(python && { analyse: python.analysePython }),
    });
  }

  async function copyProgram() {
    const text = await exported();
    try {
      await navigator.clipboard.writeText(text);
      toasts.show(m['code.export.copied'](), m['code.export.copiedBody']());
    } catch {
      toasts.show(m['code.export.copyFailed'](), m['code.export.copyFailedBody']());
    }
  }

  async function downloadProgram() {
    const text = await exported();
    const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Copy and Download give the file shown: the entry file as before, any other under its own name.
  const fileName = $derived(
    shown === files[0]
      ? programFileName(
          currentSave.value?.name ?? '',
          PROGRAM_FILE_EXTENSION[language],
          m['code.export.defaultName'](),
        )
      : shown.name,
  );

  function commit(next: string, interaction: string, file: string | undefined) {
    // The Board may have gone (an Undo) between typing and committing.
    const current = editor.circuit.components.find((c) => c.id === board.id);
    if (!current) return;
    // The file typed in, in the Program's files as they are now (ADR-0083); gone, if renamed or deleted.
    const now = programFiles(current, definition);
    const name = file ?? now[0]!.name;
    if (!now.some((f) => f.name === name)) return;
    editor.apply(
      {
        type: 'setProgram',
        componentId: board.id,
        program: compactProgram(withFileText(now, name, next)),
      },
      { interaction },
    );
  }

  /**
   * A new language starts from the open Mission's Program in it (#253), else
   * the language's default Program; Undo brings the old one back.
   */
  function chooseLanguage(next: ProgramLanguage) {
    if (next === language) return;
    editor.apply({
      type: 'setProgram',
      componentId: board.id,
      program: starters?.[next] ?? defaultProgram(definition, next),
      language: next,
    });
  }

  function openExample() {
    const chosen = exampleById(example);
    editor.apply({ type: 'replaceCircuit', circuit: exampleCircuit(chosen) });
    selection.select(EXAMPLE_BOARD_ID);
    toasts.show(
      m['code.examples.opened']({ name: EXAMPLE_TEXT[chosen.id].name() }),
      m['code.examples.openedBody'](),
    );
  }
</script>

<section class="code" aria-labelledby="code-heading" data-testid="code-panel">
  <h2 id="code-heading">{m['code.heading']({ name })}</h2>

  {#if languages.length > 1}
    <div class="tools">
      <label class="examples">
        <span>{m['code.language.label']()}</span>
        <Dropdown
          value={language}
          options={languages.map((l) => ({ value: l, label: LANGUAGE_NAMES[l]() }))}
          onchange={(value) => chooseLanguage(value as ProgramLanguage)}
          data-testid="code-language-select"
        />
      </label>
    </div>
    <p class="muted">{m['code.language.hint']()}</p>
  {/if}

  <div class="tools">
    {#if exampleIds.length > 0}
      <label class="examples">
        <span>{m['code.examples.label']()}</span>
        <Dropdown
          value={example}
          options={exampleIds.map((id) => ({ value: id, label: EXAMPLE_TEXT[id].name() }))}
          onchange={(value) => (picked = value as ExampleId)}
          data-testid="code-example-select"
        />
      </label>
      <button type="button" onclick={openExample} data-testid="code-example-open">
        {m['code.examples.open']()}
      </button>
    {/if}
    <button
      type="button"
      aria-pressed={serial.open}
      data-testid="code-serial-toggle"
      onclick={() => (serial.open = !serial.open)}
    >
      {m['serial.toggle']()}
    </button>
  </div>
  {#if exampleIds.length > 0}
    <p class="muted example-description">{EXAMPLE_TEXT[example].description()}</p>
  {/if}

  <div class="tools">
    <button
      type="button"
      aria-label={m['code.export.copyLabel']()}
      data-testid="code-copy"
      onclick={copyProgram}
    >
      {m['code.export.copy']()}
    </button>
    <button
      type="button"
      aria-label={m['code.export.downloadLabel']({ file: fileName })}
      data-testid="code-download"
      onclick={downloadProgram}
    >
      {m['code.export.download']()}
    </button>
  </div>

  <div class="tabs" role="tablist" aria-label={m['code.tabs.label']()}>
    {#each TABS as t, i (t)}
      <button
        type="button"
        role="tab"
        id="code-tab-{t}"
        aria-selected={tab === t}
        aria-controls="code-tabpanel-{t}"
        tabindex={tab === t ? 0 : -1}
        data-testid="code-tab-{t}"
        bind:this={tabButtons[i]}
        onclick={() => selectTab(t)}
        onkeydown={onTabKeydown}
      >
        {TAB_NAMES[t]()}
      </button>
    {/each}
  </div>

  <div
    class="tabpanel"
    role="tabpanel"
    id="code-tabpanel-code"
    aria-labelledby="code-tab-code"
    hidden={tab !== 'code'}
  >
    <p class="muted" id="code-keys">{m['code.keys']()}</p>

    <div class="tabs file-tabs" role="tablist" aria-label={m['code.files.label']()}>
      {#each files as f, i (f.name)}
        <button
          type="button"
          role="tab"
          id="code-file-tab-{i}"
          aria-selected={f.name === shown.name}
          aria-controls="code-file-panel"
          tabindex={f.name === shown.name ? 0 : -1}
          data-testid="code-file-tab"
          data-file={f.name}
          bind:this={fileTabs[i]}
          onclick={() => showFile(f.name)}
          onkeydown={onFileKeydown}
        >
          {f.name}
        </button>
      {/each}
    </div>
    <div class="tools">
      <button
        type="button"
        title={m['code.files.addLabel']()}
        disabled={files.length >= MAX_PROGRAM_FILES}
        data-testid="code-file-add"
        onclick={addFile}
      >
        {m['code.files.add']()}
      </button>
      {#if shown !== files[0]}
        <button
          type="button"
          aria-label={m['code.files.renameLabel']({ file: shown.name })}
          aria-expanded={renaming !== null}
          data-testid="code-file-rename"
          onclick={startRename}
        >
          {m['code.files.rename']()}
        </button>
        <button
          type="button"
          aria-label={m['code.files.deleteLabel']({ file: shown.name })}
          data-testid="code-file-delete"
          onclick={deleteFile}
        >
          {m['code.files.delete']()}
        </button>
      {/if}
    </div>
    {#if renaming !== null}
      <form class="tools" onsubmit={finishRename} data-testid="code-file-rename-form">
        <label class="examples">
          <span>{m['code.files.nameLabel']({ file: shown.name })}</span>
          <input
            type="text"
            bind:value={renaming}
            autocomplete="off"
            spellcheck="false"
            {@attach focusOnOpen}
            aria-invalid={renameTouched && renameProblem !== null}
            aria-describedby={renameTouched && renameProblem ? 'code-file-problem' : undefined}
            data-testid="code-file-name"
          />
        </label>
        <button type="submit" data-testid="code-file-save">{m['code.files.save']()}</button>
        <button type="button" onclick={() => (renaming = null)}>{m['code.files.cancel']()}</button>
      </form>
      {#if renameTouched && renameProblem}
        <p class="problem" id="code-file-problem" role="alert">{problemText(renameProblem)}</p>
      {/if}
    {/if}
    <p class="muted">
      {language === 'python' ? m['code.files.hintPython']() : m['code.files.hintC']()}
      {#if files.length >= MAX_PROGRAM_FILES}
        {m['code.files.tooMany']({ max: MAX_PROGRAM_FILES })}
      {/if}
    </p>

    <div
      role="tabpanel"
      id="code-file-panel"
      aria-labelledby="code-file-tab-{files.indexOf(shown)}"
    >
      {#await import('./CodeEditor.svelte')}
        <LoadingIndicator title={m['code.loading']()} compact />
      {:then { default: CodeEditor }}
        {#key `${board.id}:${language}:${shown.name}`}
          <CodeEditor
            bind:this={codeEditor}
            {program}
            {language}
            files={files.length > 1 ? files : []}
            file={shown.name}
            modules={definition.board?.pythonModules ?? []}
            analogInputs={(definition.board?.adcBits ?? 1) > 0}
            board={definition.board}
            label={m['code.editorLabel']({ name })}
            describedBy="code-keys"
            describe={diagnosticText}
            oncommit={commit}
            onundo={() => editor.undo()}
            onredo={() => editor.redo()}
            ondiagnostics={(list) => (diagnostics = list)}
            chips={shown === files[0] ? (board.valueChips ?? []) : []}
            componentName={chipComponentName}
          />
        {/key}
      {:catch}
        <p role="alert">{m['code.loadFailed']()}</p>
      {/await}
    </div>
  </div>

  <div
    class="tabpanel"
    role="tabpanel"
    id="code-tabpanel-flow"
    aria-labelledby="code-tab-flow"
    hidden={tab !== 'flow'}
  >
    {#if tab === 'flow'}
      {#await import('./flowchart/FlowChartView.svelte')}
        <LoadingIndicator title={m['code.flow.loading']()} compact />
      {:then { default: FlowChartView }}
        <FlowChartView {files} {language} {running} onselect={selectLines} />
      {:catch}
        <p role="alert">{m['code.flow.loadFailed']()}</p>
      {/await}
    {/if}
  </div>

  <h3 id="code-problems">{m['code.problems.heading']()}</h3>
  {#if diagnostics.length === 0 && !runtimeError}
    <p class="muted" data-testid="code-no-problems">{m['code.problems.none']()}</p>
  {:else}
    <ul class="problems" aria-labelledby="code-problems" data-testid="code-problems">
      {#each diagnostics as d, i (i)}
        <li>
          <span class="badge" aria-hidden="true">✖</span>
          <button type="button" class="link" onclick={() => goToLine(d.line, d.file)}>
            {diagnosticLine(d)}
          </button>
        </li>
      {/each}
      {#if runtimeError}
        <li data-testid="code-runtime-error">
          <span class="badge" aria-hidden="true">■</span>
          {#if runtimeError.line > 0}
            <button
              type="button"
              class="link"
              onclick={() => goToLine(runtimeError.line, runtimeError.file)}
            >
              {runtimeErrorText(runtimeError)}
            </button>
          {:else}
            {runtimeErrorText(runtimeError)}
          {/if}
        </li>
      {/if}
    </ul>
  {/if}

  <details class="help">
    <summary>{m['code.help.summary']()}</summary>
    {#if language === 'python'}
      <p>{m['code.help.python']()}</p>
    {:else}
      <p>{m['code.help.model']()}</p>
      <p>{m['code.help.pins']()}</p>
      <p>{m['code.help.serial']()}</p>
    {/if}
    <p>
      <a
        href={language === 'python' ? PYTHON_REFERENCE_URL : SUBSET_REFERENCE_URL}
        target="_blank"
        rel="noopener noreferrer"
        data-testid="code-reference-link"
      >
        {language === 'python' ? m['code.help.pythonReference']() : m['code.help.reference']()}
      </a>
    </p>
  </details>
</section>

<style>
  .code {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-lg);
  }

  h3 {
    margin: var(--space-2) 0 0;
    font-size: var(--font-size-md);
  }

  .tools {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    gap: var(--space-2);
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

  .tabpanel {
    display: flex;
    flex-direction: column;
    gap: var(--space-2);
  }

  .tabpanel[hidden] {
    display: none;
  }

  .examples {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    font-size: var(--font-size-sm);
  }

  button {
    font-size: var(--font-size-sm);
  }

  .muted {
    margin: 0;
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  .problems {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    font-size: var(--font-size-sm);
  }

  .problems li {
    display: flex;
    gap: var(--space-2);
    align-items: baseline;
  }

  .badge {
    color: var(--color-danger);
  }

  .file-tabs [role='tab'] {
    font-family: var(--font-mono);
    font-weight: 400;
  }

  .problem {
    margin: 0;
    font-size: var(--font-size-sm);
    color: var(--color-danger);
  }

  input[aria-invalid='true'] {
    border-color: var(--color-danger);
  }

  button.link {
    min-height: 0;
    padding: 0;
    border: 0;
    background: none;
    text-align: left;
    text-decoration: underline;
    color: var(--color-text);
  }

  .help {
    font-size: var(--font-size-sm);
  }

  .help summary {
    min-height: var(--size-target);
    display: flex;
    align-items: center;
    cursor: pointer;
    font-weight: 600;
  }

  .help p {
    margin: var(--space-1) 0;
  }

  a {
    color: var(--color-accent);
  }
</style>
