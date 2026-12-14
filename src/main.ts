import { mount } from 'svelte';
// First, so Paraglide reads the reactive locale before any message is rendered (#122).
import { applyDocumentLocale, documentLocaleReady } from './ui/i18n';
import './ui/theme/tokens.css';
import './ui/theme/controls.css';
import App from './ui/App.svelte';
import { EMBED_LAYOUT, isEmbedPath } from './ui/embed';
import { applyPreferences } from './ui/settings/preferences.svelte';
import { unlockAudioOnFirstGesture } from './ui/audio/audio.svelte';

const target = document.getElementById('app');
if (!target) {
  throw new Error('Sparkbench: #app mount point is missing from index.html');
}

applyDocumentLocale();
// Theme and reduced motion on <html> before the first paint (#109, #110).
applyPreferences();
// Sound left on last time starts with the first tap or key press (#76).
unlockAudioOnFirstGesture();

// `/embed#c=…` is the Embed view (#119): the same app with a cut-down layout.
const embed = isEmbedPath(window.location.pathname);
if (embed) document.documentElement.dataset.embed = 'true';

// Only English is in the initial load (#214): mount once the remembered language's messages
// have loaded, so a returning learner doesn't see the interface flash from English into their
// language. If they can't load, it starts in English and switches when they arrive. (A promise,
// not a top-level await, which would make the bundler split the entry into dozens of chunks.)
void documentLocaleReady().then(() =>
  mount(App, { target, props: embed ? { layout: EMBED_LAYOUT, embed } : {} }),
);
