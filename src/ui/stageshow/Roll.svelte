<!--
  A value whose digits roll to their new figures instead of swapping (Stageshow's
  Roll). Characters are aligned from the right, so "9.4" → "19.1" carries the
  shared places; anything that isn't a digit crossfades in its own slot.
-->
<script lang="ts">
  interface Props {
    value: string;
    class?: string;
  }
  let { value, class: className = '' }: Props = $props();

  const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const chars = $derived([...value]);
</script>

<span class="ss-roll {className}">
  {#each chars as char, i (chars.length - i)}
    {#if /\d/.test(char)}
      <span class="ss-roll__digit">
        <span class="ss-roll__strip" style:transform={`translateY(${-Number(char)}em)`}>
          {#each DIGITS as d (d)}<span>{d}</span>{/each}
        </span>
        <span class="ss-roll__sizer">0</span>
      </span>
    {:else}
      <span class="ss-roll__char">{char}</span>
    {/if}
  {/each}
</span>
