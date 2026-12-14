<!--
  Placeholder ink: a bar standing in for text or a control the story isn't about.
  Tones 1 (faintest) to 5 (darkest).
-->
<script lang="ts">
  interface Props {
    w: number | string;
    h?: number;
    r?: number;
    tone?: 1 | 2 | 3 | 4 | 5;
    class?: string;
  }
  let { w, h = 6, r, tone = 3, class: className = '' }: Props = $props();
</script>

<span
  class="ss-bar {className}"
  style:width={typeof w === 'number' ? `${w}px` : w}
  style:height={`${h}px`}
  style:border-radius={`${r ?? h / 2}px`}
  style:background={`var(--ss-ink-${tone})`}
></span>
