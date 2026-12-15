<!--
  An image with a spinner while it is on its way: while its address is still being made
  (`pending`, such as a part picture the Bench is still drawing) and while the browser
  loads it. With no address and nothing pending it is the plain grey box. Other attributes
  go on the <img>. Size and style the box from the parent with `:global(.loading-image)`.
-->
<script lang="ts">
  import type { HTMLImgAttributes } from 'svelte/elements';
  import Spinner from './Spinner.svelte';

  interface Props extends Omit<HTMLImgAttributes, 'src' | 'class'> {
    src: string | null | undefined;
    /** The address may still arrive: spin while there is none. */
    pending?: boolean;
    /** A class for the box around the image and for the image itself. */
    class?: string;
  }
  let { src, pending = false, class: className = '', width, height, ...rest }: Props = $props();

  /** The address that has finished loading (or failed to), so a new one spins again. */
  let settled = $state<string | null>(null);
  const loading = $derived(src ? settled !== src : pending);

  function markSettled(image: HTMLImageElement) {
    const done = () => (settled = image.getAttribute('src'));
    // A cached image can finish before its listeners are attached.
    if (image.complete) done();
    image.addEventListener('load', done);
    image.addEventListener('error', done);
    return () => {
      image.removeEventListener('load', done);
      image.removeEventListener('error', done);
    };
  }
</script>

<span class="loading-image {className}" data-loading={loading ? '' : undefined}>
  {#if src}
    {#key src}
      <img
        class={className || undefined}
        {src}
        {width}
        {height}
        {...rest}
        data-loading={loading ? '' : undefined}
        {@attach markSettled}
      />
    {/key}
  {/if}
  {#if loading}
    <Spinner />
  {/if}
</span>
