<!--
  The Settings page (#109): one place for preferences. Each one is stored in
  localStorage (ADR-0009) and applies at once: sound, reduced motion, theme
  and mode (#110, ADR-0057), quality level (#113), Component tolerances and language. It also
  lists the keyboard shortcuts and can reset progress, after asking.
-->
<script lang="ts">
  import { tick } from 'svelte';
  import { m } from '../../paraglide/messages.js';
  import { audio } from '../audio/audio.svelte';
  import LanguageSelector from '../LanguageSelector.svelte';
  import { progress } from '../learning/progress.svelte';
  import { run } from '../session.svelte';
  import ToolIcon from '../ToolIcon.svelte';
  import {
    MODES,
    preferences,
    QUALITY_LEVELS,
    THEMES,
    type ModeChoice,
    type QualityLevel,
    type Theme,
  } from './preferences.svelte';
  import TolerancesToggle from './TolerancesToggle.svelte';

  const modeLabels: Record<ModeChoice, () => string> = {
    system: m['settings.mode.system'],
    light: m['settings.mode.light'],
    dark: m['settings.mode.dark'],
  };
  const themeLabels: Record<Theme, () => string> = {
    workshop: m['settings.theme.workshop'],
    blueprint: m['settings.theme.blueprint'],
    circuit: m['settings.theme.circuit'],
    copper: m['settings.theme.copper'],
    ultraviolet: m['settings.theme.ultraviolet'],
    graphite: m['settings.theme.graphite'],
  };
  const qualityLabels: Record<QualityLevel, () => string> = {
    low: m['settings.quality.low'],
    medium: m['settings.quality.medium'],
    high: m['settings.quality.high'],
  };
  const qualityHints: Record<QualityLevel, () => string> = {
    low: m['settings.quality.lowHint'],
    medium: m['settings.quality.mediumHint'],
    high: m['settings.quality.highHint'],
  };

  const shortcuts = [
    m['bench.keys.pan'],
    m['bench.keys.rotate'],
    m['bench.keys.tilt'],
    m['bench.keys.zoom'],
    m['bench.keys.place'],
    m['bench.keys.select'],
    m['bench.keys.edit'],
    m['bench.keys.wire'],
    m['bench.keys.bridge'],
    m['bench.keys.cut'],
    m['bench.keys.focus'],
    m['bench.keys.wireStart'],
    m['bench.keys.movePin'],
    m['bench.keys.feature'],
    m['bench.keys.drawer'],
    m['bench.keys.run'],
    m['bench.keys.undo'],
    m['bench.keys.irRemote'],
  ];

  let confirming = $state(false);
  let resetDone = $state(false);
  let confirmButton = $state<HTMLButtonElement | null>(null);
  let resetButton = $state<HTMLButtonElement | null>(null);

  async function askReset() {
    resetDone = false;
    confirming = true;
    await tick();
    confirmButton?.focus();
  }

  async function cancelReset() {
    confirming = false;
    await tick();
    resetButton?.focus();
  }

  async function confirmReset() {
    await progress.reset();
    confirming = false;
    resetDone = true;
    await tick();
    resetButton?.focus();
  }

  function onConfirmKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.preventDefault();
      void cancelReset();
    }
  }
</script>

<div class="settings page" data-testid="settings-page">
  <header class="page-header">
    <h1>{m['settings.page.title']()}</h1>
    <p class="intro">{m['settings.page.intro']()}</p>
  </header>

  <section aria-labelledby="settings-sound">
    <h2 id="settings-sound">{m['settings.sound.heading']()}</h2>
    <label class="check">
      <input
        type="checkbox"
        data-testid="settings-sound"
        checked={!audio.muted}
        aria-describedby="settings-sound-hint"
        onchange={(e) => audio.setMuted(!e.currentTarget.checked)}
      />
      {m['settings.sound.label']()}
    </label>
    <p id="settings-sound-hint" class="hint">{m['settings.sound.hint']()}</p>
  </section>

  <section aria-labelledby="settings-motion">
    <h2 id="settings-motion">{m['settings.motion.heading']()}</h2>
    <label class="check">
      <input
        type="checkbox"
        data-testid="settings-reduced-motion"
        checked={preferences.reducedMotion}
        aria-describedby="settings-motion-hint"
        onchange={(e) => preferences.setReducedMotion(e.currentTarget.checked)}
      />
      {m['settings.motion.label']()}
    </label>
    <p id="settings-motion-hint" class="hint">
      {preferences.reducedMotionChoice === null
        ? m['settings.motion.hintSystem']()
        : m['settings.motion.hint']()}
    </p>
  </section>

  <section aria-labelledby="settings-mode">
    <h2 id="settings-mode">{m['settings.mode.heading']()}</h2>
    <fieldset class="segmented" aria-describedby="settings-mode-hint">
      <legend class="visually-hidden">{m['settings.mode.heading']()}</legend>
      {#each MODES as mode (mode)}
        <label class="option">
          <input
            type="radio"
            name="settings-mode"
            value={mode}
            data-testid={`settings-mode-${mode}`}
            checked={preferences.mode === mode}
            onchange={() => preferences.setMode(mode)}
          />
          <ToolIcon name={mode} />
          <span>{modeLabels[mode]()}</span>
        </label>
      {/each}
    </fieldset>
    <p id="settings-mode-hint" class="hint">{m['settings.mode.hint']()}</p>
  </section>

  <section aria-labelledby="settings-theme">
    <h2 id="settings-theme">{m['settings.theme.heading']()}</h2>
    <fieldset class="themes">
      <legend class="visually-hidden">{m['settings.theme.heading']()}</legend>
      {#each THEMES as theme (theme)}
        <label class="option">
          <input
            type="radio"
            name="settings-theme"
            value={theme}
            data-testid={`settings-theme-${theme}`}
            checked={preferences.theme === theme}
            onchange={() => preferences.setTheme(theme)}
          />
          <span
            class="swatch"
            aria-hidden="true"
            style:--swatch-bg={`var(--color-swatch-${theme}-bg)`}
            style:--swatch-surface={`var(--color-swatch-${theme}-surface)`}
            style:--swatch-accent={`var(--color-swatch-${theme}-accent)`}
          ></span>
          <span>{themeLabels[theme]()}</span>
        </label>
      {/each}
    </fieldset>
  </section>

  <section aria-labelledby="settings-quality">
    <h2 id="settings-quality">{m['settings.quality.heading']()}</h2>
    <fieldset>
      <legend class="visually-hidden">{m['settings.quality.heading']()}</legend>
      {#each QUALITY_LEVELS as level (level)}
        <label class="choice">
          <input
            type="radio"
            name="settings-quality"
            value={level}
            data-testid={`settings-quality-${level}`}
            checked={preferences.quality === level}
            aria-describedby={`settings-quality-${level}-hint`}
            onchange={() => preferences.setQuality(level)}
          />
          <span class="choice-text">
            <span>{qualityLabels[level]()}</span>
            <span id={`settings-quality-${level}-hint`} class="hint">{qualityHints[level]()}</span>
          </span>
        </label>
      {/each}
    </fieldset>
  </section>

  <section aria-labelledby="settings-simulation">
    <h2 id="settings-simulation">{m['settings.simulation.heading']()}</h2>
    <TolerancesToggle {run} />
  </section>

  <section aria-labelledby="settings-language">
    <h2 id="settings-language">{m['settings.language.heading']()}</h2>
    <LanguageSelector id="settings-language-selector" />
  </section>

  <section aria-labelledby="settings-keys">
    <h2 id="settings-keys">{m['settings.keys.heading']()}</h2>
    <p class="hint">{m['bench.keys.title']()}</p>
    <ul class="keys" data-testid="settings-shortcuts">
      {#each shortcuts as shortcut, i (i)}
        <li>{shortcut()}</li>
      {/each}
    </ul>
  </section>

  <section aria-labelledby="settings-progress">
    <h2 id="settings-progress">{m['settings.progress.heading']()}</h2>
    <p class="hint">{m['settings.progress.hint']()}</p>
    {#if confirming}
      <div
        class="confirm"
        role="alertdialog"
        aria-labelledby="settings-reset-question"
        aria-describedby="settings-reset-detail"
        tabindex="-1"
        onkeydown={onConfirmKeydown}
        data-testid="settings-reset-confirm"
      >
        <p id="settings-reset-question"><strong>{m['settings.progress.confirmTitle']()}</strong></p>
        <p id="settings-reset-detail">{m['settings.progress.confirmDetail']()}</p>
        <div class="buttons">
          <button
            type="button"
            class="danger"
            data-testid="settings-reset-yes"
            bind:this={confirmButton}
            onclick={() => void confirmReset()}
          >
            {m['settings.progress.confirm']()}
          </button>
          <button type="button" data-testid="settings-reset-no" onclick={() => void cancelReset()}>
            {m['settings.progress.cancel']()}
          </button>
        </div>
      </div>
    {:else}
      <button
        type="button"
        data-testid="settings-reset"
        bind:this={resetButton}
        onclick={() => void askReset()}
      >
        {m['settings.progress.reset']()}
      </button>
    {/if}
    <p role="status" class="status" data-testid="settings-reset-status">
      {resetDone ? m['settings.progress.done']() : ''}
    </p>
  </section>
</div>

<style>
  .settings {
    max-width: 60rem;
  }

  /* Each group of settings: its name on the left, its controls on the right (wide screens). */
  section {
    display: grid;
    gap: var(--space-2) var(--space-6);
    padding: var(--space-5) 0;
    border-top: 1px solid var(--color-border);
  }

  .page-header + section {
    border-top: 0;
    padding-top: 0;
  }

  @media (min-width: 768px) {
    section {
      grid-template-columns: 14rem 1fr;
      align-items: start;
    }

    section > :global(:not(h2)) {
      grid-column: 2;
    }
  }

  h2 {
    margin: 0;
    font-size: var(--font-size-md);
    font-weight: 700;
  }

  fieldset {
    display: grid;
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    border: 0;
  }

  .check,
  .choice {
    display: flex;
    align-items: flex-start;
    gap: var(--space-3);
    min-height: var(--size-target);
    cursor: pointer;
  }

  /* Quality levels: a card per choice; the chosen one gets a thick accent edge. */
  .choice {
    padding: var(--space-3);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
    transition:
      border-color var(--duration-fast) var(--ease-out),
      box-shadow var(--duration-fast) var(--ease-out);
  }

  .choice:hover {
    border-color: var(--color-border-strong);
  }

  .choice:has(input:checked) {
    border-color: var(--color-accent);
    background: var(--color-accent-soft);
    box-shadow: inset 4px 0 0 var(--color-accent);
  }

  .choice:has(input:focus-visible) {
    outline: 3px solid var(--color-focus);
    outline-offset: 2px;
  }

  /* Mode and Theme: each choice is a button with an icon or swatch, then its name. */
  .segmented {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .themes {
    grid-template-columns: repeat(auto-fill, minmax(10.5rem, 1fr));
  }

  .option {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    min-height: var(--size-target);
    padding: var(--space-2) var(--space-3);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-md);
    background: var(--color-surface);
    box-shadow: var(--shadow-xs);
    font-size: var(--font-size-sm);
    font-weight: 550;
    cursor: pointer;
    transition:
      border-color var(--duration-fast) var(--ease-out),
      background-color var(--duration-fast) var(--ease-out);
  }

  .segmented .option {
    flex: 1 1 0;
    justify-content: center;
    min-width: max-content;
  }

  .option:hover {
    border-color: var(--color-text-muted);
    background: var(--color-surface-2);
  }

  /* The chosen one: tinted, with an accent edge and a bar along the bottom (not colour alone). */
  .option:has(input:checked) {
    border-color: var(--color-accent);
    background: var(--color-accent-soft);
    box-shadow: inset 0 -3px 0 var(--color-accent);
    font-weight: 700;
  }

  .option:has(input:focus-visible) {
    outline: 3px solid var(--color-focus);
    outline-offset: 2px;
  }

  /* The radio button itself covers the whole option, unseen: the option is what you press. */
  .option input[type='radio'] {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
  }

  .option :global(.icon-svg) {
    width: 1.25em;
    height: 1.25em;
  }

  /* The Theme's background and surface, with a dot of its accent. */
  .swatch {
    position: relative;
    flex: none;
    width: 1.75rem;
    height: 1.75rem;
    border: 1px solid var(--color-border-strong);
    border-radius: 50%;
    background: linear-gradient(135deg, var(--swatch-bg) 0 50%, var(--swatch-surface) 50% 100%);
  }

  .swatch::after {
    content: '';
    position: absolute;
    inset: 28%;
    border-radius: 50%;
    background: var(--swatch-accent);
  }

  @media (forced-colors: active) {
    .option:has(input:checked) {
      border: 2px solid Highlight;
    }
  }

  input[type='checkbox'],
  input[type='radio'] {
    flex: none;
    width: 1.15rem;
    height: 1.15rem;
    margin: 0.15rem 0 0;
    accent-color: var(--color-accent);
  }

  .choice-text {
    display: grid;
    gap: 2px;
  }

  .hint {
    margin: var(--space-1) 0 0;
    color: var(--color-text-muted);
    font-size: var(--font-size-sm);
  }

  .keys {
    margin: var(--space-2) 0 0;
    padding-left: var(--space-5);
    display: grid;
    gap: var(--space-1);
  }

  button {
    margin-top: var(--space-2);
    padding-inline: var(--space-4);
  }

  .confirm {
    margin-top: var(--space-2);
    padding: var(--space-4);
    border: 2px solid var(--color-danger);
    border-radius: var(--radius-lg);
    background: var(--color-surface);
  }

  .confirm p {
    margin: 0 0 var(--space-2);
  }

  .buttons {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .status {
    margin: var(--space-2) 0 0;
    min-height: 1.2em;
  }
</style>
