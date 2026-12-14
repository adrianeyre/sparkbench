<!--
  The stage's pointer: Stageshow's "arrow" style, one solid rounded arrowhead
  with its tip at the hotspot. The Act moves it by setting its transform.
-->
<script lang="ts">
  interface Props {
    element?: HTMLElement | null;
  }
  let { element = $bindable(null) }: Props = $props();
</script>

<div class="ss-cursor" bind:this={element} aria-hidden="true">
  <span class="ss-cursor__press">
    <svg width="22" height="22" viewBox="0 0 22 22" class="ss-cursor__arrow">
      <path d="M4 3 18.5 9.6 11.8 11.8 9.6 18.5Z" />
    </svg>
  </span>
</div>
