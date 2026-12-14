<!--
  The CodeMirror 6 editor for a microcontroller Board's program (#100). This
  component is the lazy chunk: CodeMirror and the C-subset compiler load only
  when a microcontroller Board is selected, never in the first-load bundle.

  - C or Python highlighting (Python's in a lazy chunk of its own, #177), line
    numbers, bracket matching, auto-indent and the built-in API names as
    completions.
  - Compile errors show inline (a gutter marker and an underline on the line)
    and are reported to the parent for its Problems list.
  - Edits become `setProgram` commands: the first change at once (so a Run
    ends straight away), then at most every 400 ms, with a burst of typing
    merged into one undo step. CodeMirror keeps no history of its own: Undo
    and Redo (Ctrl/Cmd+Z, Ctrl+Y, Shift+Ctrl/Cmd+Z) are the app's, so the
    Undo button and the keys always agree.
  - Tab indents. Escape, then Tab, leaves the editor (CodeMirror's tab-focus
    escape), so keyboard focus is never trapped.
  - Value chips (#251, `value-chips.ts`): values a sample Program marks as safe
    to tweak, opened with a click or Alt+Enter into a small control.
-->
<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import {
    autocompletion,
    closeBrackets,
    closeBracketsKeymap,
    completeFromList,
    completionKeymap,
  } from '@codemirror/autocomplete';
  import { defaultKeymap, indentWithTab } from '@codemirror/commands';
  import { cpp } from '@codemirror/lang-cpp';
  import {
    bracketMatching,
    HighlightStyle,
    indentOnInput,
    indentUnit,
    syntaxHighlighting,
  } from '@codemirror/language';
  import { linter, lintGutter, setDiagnostics, type Diagnostic } from '@codemirror/lint';
  import { EditorState, type Extension, type Text } from '@codemirror/state';
  import {
    drawSelection,
    EditorView,
    highlightActiveLine,
    highlightActiveLineGutter,
    keymap,
    lineNumbers,
  } from '@codemirror/view';
  import { tags } from '@lezer/highlight';
  import type { PlacedChip, ValueChip } from '../../model/value-chips';
  import { m } from '../../paraglide/messages.js';
  import { valueChipLink } from './value-chip-link.svelte';
  import { chipName } from './value-chip-text';
  import { setLinkedComponent, valueChips, type ValueChipsExtension } from './value-chips';
  import { resyncChips, setChipSpecs } from './value-chips-state';
  import ValueChipPopover from './ValueChipPopover.svelte';
  import type { ProgramFile } from '../../model/circuit';
  import {
    BUILTIN_NAMES,
    boardCompileOptions,
    compileProgram,
    type BoardCompileInfo,
    type Diagnostic as ProgramDiagnostic,
  } from '../../sim/mcu';

  interface Props {
    /** The Board's program in the Circuit. */
    program: string;
    /** The Program's language (ADR-0061). */
    language?: 'c' | 'python';
    /** The modules a Python Program may import on this board. */
    modules?: readonly string[];
    /** Whether the board has analog inputs; the Pi-style board does not (#227). */
    analogInputs?: boolean;
    /** Accessible name of the editing area. */
    label: string;
    /** Id of the element describing how to leave the editor. */
    describedBy: string;
    /** Words one diagnostic for the inline marker. */
    describe: (diagnostic: ProgramDiagnostic) => string;
    /** A changed program; edits with the same `interaction` are one undo step. */
    /** `file` is the Program file this editor was opened on (ADR-0083), even once another is shown. */
    oncommit: (program: string, interaction: string, file: string | undefined) => void;
    onundo: () => void;
    onredo: () => void;
    /** The current compile errors (empty when the program compiles). */
    ondiagnostics: (diagnostics: readonly ProgramDiagnostic[]) => void;
    /** The board's Pin constants, serial ports and libraries. */
    board?: BoardCompileInfo | undefined;
    /** The Program's value chips (#251). */
    chips?: readonly ValueChip[];
    /** A Component's name on the Bench, for a chip linked to it (null when it isn't there). */
    componentName?: (componentId: string) => string | null;
    /**
     * Every file of the Program (ADR-0083), when it has more than one: they are
     * compiled together, with `program` as the text of `file`, the one shown.
     */
    files?: readonly ProgramFile[];
    /** The name of the Program file shown, when `files` is given. */
    file?: string;
  }

  let {
    program,
    language = 'c',
    modules = [],
    analogInputs = true,
    label,
    describedBy,
    describe,
    oncommit,
    onundo,
    onredo,
    ondiagnostics,
    board,
    chips = [],
    componentName = () => null,
    files = [],
    file,
  }: Props = $props();

  /** A pause in typing longer than this starts a new undo step (ms). */
  const NEW_STEP_AFTER = 1500;
  /** Changes are committed at most this often while typing (ms). */
  const COMMIT_EVERY = 400;

  let host: HTMLDivElement;
  /** Counts typing bursts, so each gets its own interaction id. */
  let interactions = 0;
  let view: EditorView | null = null;
  /** The program as last committed to (or received from) the Circuit. */
  let committed = untrack(() => program);
  /** The file this editor shows: its last edit still goes to it after the panel moves on. */
  const openedOn = untrack(() => file);
  let interaction = newInteraction();
  let lastEdit = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;

  // ---- value chips (#251) ----------------------------------------------------

  let chipExtension: ValueChipsExtension | null = null;
  /** The chips the editor was last given, to notice a new set. */
  let chipKey = untrack(() => JSON.stringify(chips));
  const hasChips = $derived(chips.length > 0);
  const helpId = `${untrack(() => describedBy)}-chips`;
  /** The open chip control: which chip, its current place in the text, and where to show it. */
  let open = $state.raw<{ placed: PlacedChip; at: { top: number; left: number } } | null>(null);
  /** Read out when the cursor moves into a chip. */
  let announcement = $state('');
  let wrapper: HTMLDivElement;
  let hoveredComponent: string | null = null;
  let cursorComponent: string | null = null;

  function linkFromCode(): void {
    valueChipLink.fromCode =
      hoveredComponent ?? open?.placed.chip.componentId ?? cursorComponent ?? null;
  }

  function openChip(placed: PlacedChip): void {
    if (!view) return;
    const coords = view.coordsAtPos(placed.to) ?? view.coordsAtPos(placed.from);
    const box = wrapper.getBoundingClientRect();
    const top = coords ? coords.bottom - box.top + 4 : 0;
    const left = coords ? Math.max(0, Math.min(coords.left - box.left, box.width - 288)) : 0;
    open = { placed, at: { top, left } };
    linkFromCode();
  }

  function closeChip(returnFocus: boolean): void {
    const was = open;
    open = null;
    linkFromCode();
    if (returnFocus && view && was) {
      const chip = chipExtension?.placed(view).find((p) => p.chip.id === was.placed.chip.id);
      view.dispatch({ selection: { anchor: chip?.to ?? was.placed.to } });
      view.focus();
    }
  }

  function changeChip(value: string | number | boolean): void {
    if (!view || !open || !chipExtension) return;
    chipExtension.change(view, open.placed.chip.id, value);
  }

  /** Keeps the open control on the chip as the text changes; closes it if the chip has gone. */
  function followOpenChip(): void {
    if (!open || !view || !chipExtension) return;
    const id = open.placed.chip.id;
    const placed = chipExtension.placed(view).find((p) => p.chip.id === id);
    if (placed) open = { ...open, placed };
    else closeChip(false);
  }

  function newInteraction(): string {
    interactions += 1;
    return `code-${interactions}`;
  }

  function flush(): void {
    clearTimeout(timer);
    timer = undefined;
    if (!view) return;
    const text = view.state.doc.toString();
    if (text === committed) return;
    committed = text;
    oncommit(text, interaction, openedOn);
  }

  function edited(): void {
    const now = performance.now();
    if (now - lastEdit > NEW_STEP_AFTER) interaction = newInteraction();
    lastEdit = now;
    if (timer === undefined) {
      // Leading edge: the first change of a burst applies at once (and ends a Run).
      flush();
      timer = setTimeout(() => {
        timer = undefined;
        flush();
      }, COMMIT_EVERY);
    }
  }

  /** Position of a 1-based line and column, clamped to the document. */
  function position(doc: Text, line: number, column: number): number {
    const l = doc.line(Math.min(Math.max(line, 1), doc.lines));
    return Math.min(l.from + Math.max(column - 1, 0), l.to);
  }

  async function compile(source: string): Promise<readonly ProgramDiagnostic[]> {
    // A Program of several files compiles as one, with this file as typed (ADR-0083).
    const all =
      files.length > 1
        ? files.map((f) => (f.name === file ? { name: f.name, text: source } : f))
        : null;
    if (language === 'python') {
      const { compilePython } = await import('../../sim/python');
      // A board with no ADC (the Pi-style board) points an analog read to an ADC chip (#227).
      const result = compilePython(all ?? source, { modules, analogInputs });
      return result.ok ? [] : result.errors;
    }
    const result = compileProgram(all ?? source, boardCompileOptions(board));
    return result.ok ? [] : result.errors;
  }

  async function lint(doc: Text): Promise<Diagnostic[]> {
    const errors = await compile(doc.toString());
    ondiagnostics(errors);
    // Every file's errors go to the Problems list; only this file's are marked here.
    const here = errors.filter((d) => d.file === undefined || d.file === file);
    return here.map((d) => {
      const from = position(doc, d.line, d.column);
      let to = position(doc, d.endLine, d.endColumn);
      if (to <= from) to = Math.min(from + 1, doc.length);
      // An error at the very end (a missing `}`) marks the last character.
      const start = from === doc.length && from > 0 ? from - 1 : from;
      return { from: start, to: Math.max(to, start + 1), severity: 'error', message: describe(d) };
    });
  }

  /** True once the editor is built (its language's highlighting loads first). */
  export function ready(): boolean {
    return view !== null;
  }

  /** Moves the cursor to the start of a line and focuses the editor (from the Problems list). */
  export function goToLine(line: number): void {
    if (!view) return;
    const at = position(view.state.doc, line, 1);
    view.dispatch({ selection: { anchor: at }, scrollIntoView: true });
    view.focus();
  }

  /** Selects whole lines (a Flow chart block's, #189) and focuses the editor. */
  export function selectLines(from: number, to: number): void {
    if (!view) return;
    const doc = view.state.doc;
    const first = doc.line(Math.min(Math.max(from, 1), doc.lines));
    const last = doc.line(Math.min(Math.max(to, from, 1), doc.lines));
    view.dispatch({ selection: { anchor: first.from, head: last.to }, scrollIntoView: true });
    view.focus();
  }

  const highlight = HighlightStyle.define([
    {
      tag: [
        tags.keyword,
        tags.controlKeyword,
        tags.definitionKeyword,
        tags.operatorKeyword,
        tags.moduleKeyword,
      ],
      class: 'tok-keyword',
    },
    { tag: [tags.typeName, tags.standard(tags.typeName)], class: 'tok-type' },
    { tag: [tags.number, tags.bool], class: 'tok-number' },
    { tag: [tags.string, tags.character, tags.special(tags.string)], class: 'tok-string' },
    { tag: [tags.comment, tags.lineComment, tags.blockComment], class: 'tok-comment' },
    { tag: [tags.processingInstruction, tags.macroName], class: 'tok-meta' },
    { tag: [tags.function(tags.variableName)], class: 'tok-function' },
  ]);

  onMount(() => {
    let cancelled = false;
    if (language === 'python')
      void import('./highlight-python').then((mode) => {
        if (!cancelled) start(mode.python(), mode.PYTHON_NAMES, 4);
      });
    else start(cpp(), BUILTIN_NAMES, 2);
    return () => {
      cancelled = true;
      valueChipLink.fromCode = null;
      flush();
      view?.destroy();
      view = null;
    };
  });

  /** Builds the editor once its language's highlighting has loaded. */
  function start(mode: Extension, names: readonly string[], tabSize: number): void {
    const completions = completeFromList(
      names.map((name) => ({
        label: name,
        type: /^[A-Z_0-9]+$/.test(name) ? 'constant' : 'function',
      })),
    );
    chipExtension = valueChips({
      chips: untrack(() => chips),
      describe: chipName,
      open: (placed) => openChip(placed),
      hover: (componentId) => {
        hoveredComponent = componentId;
        linkFromCode();
      },
      cursor: (placed) => {
        cursorComponent = placed?.chip.componentId ?? null;
        linkFromCode();
        announcement = placed ? m['code.chips.announce']({ name: chipName(placed) }) : '';
      },
    });
    view = new EditorView({
      parent: host,
      state: EditorState.create({
        doc: committed,
        extensions: [
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          drawSelection(),
          indentOnInput(),
          bracketMatching(),
          closeBrackets(),
          mode,
          syntaxHighlighting(highlight),
          autocompletion({ override: [completions], icons: false }),
          lintGutter(),
          linter((v) => lint(v.state.doc), { delay: 300 }),
          EditorState.tabSize.of(tabSize),
          indentUnit.of(' '.repeat(tabSize)),
          // Long lines wrap, so a phone-width editor never hides the start of a line.
          EditorView.lineWrapping,
          keymap.of([
            { key: 'Mod-z', run: () => (flush(), onundo(), true), preventDefault: true },
            { key: 'Mod-y', run: () => (flush(), onredo(), true), preventDefault: true },
            { key: 'Shift-Mod-z', run: () => (flush(), onredo(), true), preventDefault: true },
            ...closeBracketsKeymap,
            ...completionKeymap,
            indentWithTab,
            ...defaultKeymap,
          ]),
          chipExtension.extension,
          EditorView.contentAttributes.of({
            'aria-label': label,
            'aria-describedby': untrack(() => hasChips) ? `${describedBy} ${helpId}` : describedBy,
            'data-testid': 'code-editor-content',
          }),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              edited();
              followOpenChip();
            }
            if (update.focusChanged && !update.view.hasFocus) {
              flush();
              interaction = newInteraction();
            }
          }),
        ],
      }),
    });
    // Lint at once, so errors show (and reach the Problems list) without waiting for a keystroke.
    const created = view;
    void lint(created.state.doc).then((list) => {
      if (view === created) created.dispatch(setDiagnostics(created.state, list));
    });
  }

  // Undo, Redo, an Example or another tab changed the program: show it.
  $effect(() => {
    const next = program;
    if (!view || next === committed) return;
    clearTimeout(timer);
    timer = undefined;
    committed = next;
    interaction = newInteraction();
    if (view.state.doc.toString() === next) return;
    const head = Math.min(view.state.selection.main.head, next.length);
    view.dispatch({
      changes: { from: 0, to: view.state.doc.length, insert: next },
      selection: { anchor: head },
      // Undo, Redo or a new Program: find the value chips again from their context.
      annotations: resyncChips.of(true),
    });
  });

  // Another Template opened on the same Board: its own value chips.
  $effect(() => {
    const key = JSON.stringify(chips);
    if (!view || key === chipKey) return;
    chipKey = key;
    const next = chips;
    untrack(() => view?.dispatch({ effects: setChipSpecs.of(next) }));
  });

  // A Component hovered on the Bench: its value chips are drawn linked.
  $effect(() => {
    const linked = valueChipLink.fromBench;
    untrack(() => view?.dispatch({ effects: setLinkedComponent.of(linked) }));
  });
</script>

<div class="code-editor-wrap" bind:this={wrapper}>
  {#if hasChips}
    <p class="chips-help" id={helpId}>{m['code.chips.help']()}</p>
  {/if}
  <div class="code-editor" bind:this={host} data-testid="code-editor"></div>
  {#if open}
    {#key open.placed.chip.id}
      <ValueChipPopover
        placed={open.placed}
        at={open.at}
        componentName={open.placed.chip.componentId
          ? componentName(open.placed.chip.componentId)
          : null}
        onchange={changeChip}
        onclose={closeChip}
      />
    {/key}
  {/if}
  <p class="visually-hidden" aria-live="polite" data-testid="value-chip-announcement">
    {announcement}
  </p>
</div>

<style>
  .code-editor-wrap {
    position: relative;
  }

  .chips-help {
    margin: 0 0 var(--space-2);
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  /* Value chips (#251): a dashed outline and an underline, so colour is never the only cue. */
  .code-editor :global(.cm-value-chip) {
    outline: 1px dashed var(--color-accent);
    outline-offset: 1px;
    border-radius: 3px;
    text-decoration: underline;
    text-decoration-style: dotted;
    text-underline-offset: 3px;
    background: color-mix(in srgb, var(--color-accent) 10%, transparent);
    cursor: pointer;
  }

  /* A colour chip shows its colour as a bar at its start, beside the hex text. */
  .code-editor :global(.cm-value-chip[style*='--chip-swatch']) {
    border-left: 0.6em solid var(--chip-swatch);
    padding-left: 2px;
  }

  /* The chip at the cursor, and chips of the Component hovered on the Bench: a solid, thicker ring. */
  .code-editor :global(.cm-value-chip-active),
  .code-editor :global(.cm-value-chip-linked) {
    outline: 2px solid var(--color-focus);
  }

  .code-editor :global(.cm-value-chip-linked) {
    font-weight: 700;
  }

  .code-editor {
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    overflow: hidden;
    background: var(--color-surface);
  }

  .code-editor :global(.cm-editor) {
    height: min(22rem, 45vh);
    /* 16 px keeps phones from zooming in when the editor is tapped. */
    font-size: 16px;
    color: var(--color-text);
    background: var(--color-surface);
  }

  .code-editor :global(.cm-scroller) {
    font-family: var(--font-mono);
    line-height: 1.45;
  }

  .code-editor :global(.cm-editor.cm-focused) {
    outline: 3px solid var(--color-focus);
    outline-offset: -3px;
  }

  .code-editor :global(.cm-gutters) {
    background: var(--color-surface-2);
    color: var(--color-text-muted);
    border-right: 1px solid var(--color-border);
  }

  .code-editor :global(.cm-activeLine),
  .code-editor :global(.cm-activeLineGutter) {
    background: color-mix(in srgb, var(--color-accent) 8%, transparent);
  }

  .code-editor :global(.cm-content) {
    caret-color: var(--color-text);
  }

  .code-editor :global(.cm-cursor) {
    border-left-color: var(--color-text);
  }

  .code-editor :global(.cm-selectionBackground),
  .code-editor :global(.cm-focused .cm-selectionBackground) {
    background: color-mix(in srgb, var(--color-accent) 25%, transparent);
  }

  .code-editor :global(.cm-matchingBracket) {
    outline: 1px solid var(--color-accent);
    background: transparent;
  }

  /* Errors: a wavy underline and a gutter marker, so colour is not the only cue. */
  .code-editor :global(.cm-lintRange-error) {
    background-image: none;
    text-decoration: underline wavy var(--color-danger);
    text-decoration-skip-ink: none;
  }

  .code-editor :global(.cm-tooltip) {
    border: 1px solid var(--color-border);
    background: var(--color-surface);
    color: var(--color-text);
  }

  .code-editor :global(.cm-tooltip-autocomplete ul li[aria-selected]) {
    background: var(--color-accent);
    color: var(--color-accent-text);
  }

  .code-editor :global(.tok-keyword) {
    color: var(--color-code-keyword);
    font-weight: 600;
  }

  .code-editor :global(.tok-type) {
    color: var(--color-code-type);
  }

  .code-editor :global(.tok-number) {
    color: var(--color-code-number);
  }

  .code-editor :global(.tok-string) {
    color: var(--color-code-string);
  }

  .code-editor :global(.tok-comment) {
    color: var(--color-code-comment);
    font-style: italic;
  }

  .code-editor :global(.tok-meta) {
    color: var(--color-code-meta);
  }

  .code-editor :global(.tok-function) {
    color: var(--color-code-function);
  }
</style>
