<script lang="ts">
  import { m } from '../../paraglide/messages.js';
  import LanguageSelector from '../LanguageSelector.svelte';
  import ExamToggle from '../learning/ExamToggle.svelte';
  import BrandMark from './BrandMark.svelte';
  import HelpMenu from './HelpMenu.svelte';
  import SoundToggle from '../audio/SoundToggle.svelte';
  import { router, SECTIONS, type Section } from '../router.svelte';

  const labels: Record<Section, () => string> = {
    bench: m['app.nav.bench'],
    missions: m['app.nav.missions'],
    lessons: m['app.nav.lessons'],
    quiz: m['app.nav.quiz'],
    library: m['app.nav.library'],
    settings: m['app.nav.settings'],
  };

  function navigate(event: MouseEvent, section: Section) {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    router.go(section);
  }

  let list = $state<HTMLUListElement | null>(null);

  // On a phone the sections scroll sideways: keep the current one in view.
  $effect(() => {
    void router.section;
    const current = list?.querySelector<HTMLElement>('[aria-current="page"]');
    if (current && list && list.scrollWidth > list.clientWidth) {
      list.scrollLeft = current.offsetLeft - (list.clientWidth - current.offsetWidth) / 2;
    }
  });
</script>

<nav class="nav" aria-label={m['app.nav.label']()}>
  <span class="brand">
    <BrandMark size={28} />
    <span class="wordmark">{m.app_title()}</span>
  </span>
  <ul bind:this={list}>
    {#each SECTIONS as section (section)}
      <li>
        <a
          href={router.href(section)}
          aria-current={router.section === section ? 'page' : undefined}
          onclick={(e) => navigate(e, section)}
        >
          {labels[section]()}
        </a>
      </li>
    {/each}
  </ul>
  <div class="utilities">
    <SoundToggle />
    <ExamToggle />
    <HelpMenu />
    <LanguageSelector />
  </div>
</nav>

<style>
  .nav {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2) var(--space-5);
    min-height: var(--size-nav);
    padding: var(--space-1) var(--space-4);
    padding-inline: max(var(--space-4), env(safe-area-inset-left))
      max(var(--space-4), env(safe-area-inset-right));
  }

  .brand {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
  }

  .wordmark {
    font-weight: 800;
    font-size: var(--font-size-lg);
    letter-spacing: -0.03em;
    color: var(--color-brand);
  }

  ul {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1);
    margin: 0;
    padding: 0;
    list-style: none;
    flex: 1;
  }

  a {
    position: relative;
    display: inline-flex;
    align-items: center;
    min-height: var(--size-target);
    padding: var(--space-2) var(--space-3);
    border-radius: var(--radius-md);
    color: var(--color-text-muted);
    font-weight: 600;
    text-decoration: none;
    transition:
      background-color var(--duration-fast) var(--ease-out),
      color var(--duration-fast) var(--ease-out);
  }

  a:hover {
    background: var(--color-surface-2);
    color: var(--color-text);
  }

  /* The current section: a filled tab, plus a bar, so it never relies on colour alone. */
  a[aria-current='page'] {
    background: var(--color-accent-soft);
    color: var(--color-accent);
  }

  a[aria-current='page']::after {
    content: '';
    position: absolute;
    left: var(--space-3);
    right: var(--space-3);
    bottom: 3px;
    height: 2px;
    border-radius: 2px;
    background: currentColor;
  }

  /* Sound, Exam mode, Help and Language: one cluster at the end of the bar. */
  .utilities {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-2);
  }

  @media (max-width: 480px) {
    .nav {
      padding: var(--space-1) var(--space-2) var(--space-2);
      gap: var(--space-1) var(--space-2);
    }

    .brand {
      display: none;
    }

    /*
     * Phones (#107): the sections on one row that scrolls sideways, faded at the
     * edges so it's clear there's more, and the rest below.
     */
    ul {
      flex: 1 0 100%;
      flex-wrap: nowrap;
      overflow-x: auto;
      scroll-behavior: smooth;
      scroll-snap-type: x proximity;
      scrollbar-width: none;
      mask-image: linear-gradient(
        to right,
        transparent,
        currentColor var(--space-2),
        currentColor calc(100% - var(--space-6)),
        transparent
      );
    }

    ul::-webkit-scrollbar {
      display: none;
    }

    li {
      flex: none;
      scroll-snap-align: center;
    }

    li:last-child {
      padding-inline-end: var(--space-5);
    }

    a {
      padding: var(--space-2) var(--space-3);
    }

    .utilities {
      flex: 1 0 100%;
      justify-content: space-between;
    }
  }
</style>
