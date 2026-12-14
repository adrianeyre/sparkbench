<script lang="ts">
  import { m } from '../paraglide/messages.js';
  import Dropdown from './Dropdown.svelte';
  import { availableLocales, chooseLocale, currentLocale, localeName, type Locale } from './i18n';

  interface Props {
    /** Element id, unique on the page (the Settings page has a second selector, #109). */
    id?: string;
  }
  let { id = 'language-selector' }: Props = $props();
  // Reactive: switching language re-renders in place, with no reload (#122).
  const current = $derived(currentLocale());

  // Each language by its own name, in alphabetical order.
  const options = availableLocales
    .map((locale) => ({ value: locale, label: localeName(locale), lang: locale }))
    .sort((a, b) => a.label.localeCompare(b.label));

  function onChange(value: string) {
    if (value !== current) void chooseLocale(value as Locale);
  }
</script>

<div class="language">
  <label for={id}>{m['app.language.label']()}</label>
  <Dropdown
    {id}
    {options}
    value={current}
    onchange={onChange}
    disabled={availableLocales.length < 2}
  />
</div>

<style>
  .language {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--font-size-sm);
  }

  label {
    color: var(--color-text-muted);
  }

  @media (max-width: 480px) {
    label {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
    }
  }
</style>
