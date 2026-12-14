<!--
  Line icons for the Bench's everyday tools, drawn to the 24-unit grid the other
  toolbar icons use. Decorative only: each button names itself with aria-label
  (and shows the name as a tooltip on hover).
-->
<script lang="ts" module>
  export type ToolIconName =
    | 'wire'
    | 'rotate'
    | 'duplicate'
    | 'delete'
    | 'select'
    | 'cancel'
    | 'undo'
    | 'redo'
    | 'saves'
    | 'templates'
    | 'export'
    | 'import'
    | 'share'
    | 'system'
    | 'light'
    | 'dark'
    | 'chevron'
    | 'check'
    | 'explain'
    | 'meter'
    | 'scope'
    | 'logic'
    | 'graphs'
    | 'serial'
    | 'network'
    | 'sdCard'
    | 'challenges'
    | 'assembly'
    | 'diagnose'
    | 'help'
    | 'keyboard';

  const PATHS: Record<ToolIconName, string> = {
    // A Wire: two ends joined by a curve.
    wire: 'M5 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM19 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM6.5 15.5C9 9 14 15 17.5 8.5',
    // A circular arrow, clockwise.
    rotate: 'M20 11a8 8 0 1 1-2.3-5.7M20 4v5h-5',
    // Two overlapping sheets.
    duplicate: 'M9 9h11v11H9zM5 15H4V4h11v1',
    // A mouse pointer.
    select: 'M6 3l12 9-5.5 1.5L15 20l-2.5 1-2.5-6.5L6 18z',
    // A cross: stop what is waiting.
    cancel: 'M6 6l12 12M18 6 6 18',
    // A rubbish bin.
    delete: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6',
    // Arrows curling back and forward.
    undo: 'M9 14 4 9l5-5M4 9h11a5 5 0 0 1 0 10h-3',
    redo: 'M15 14l5-5-5-5M20 9H9a5 5 0 0 0 0 10h3',
    // A floppy disk.
    saves: 'M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6',
    // A page of blocks.
    templates: 'M4 4h16v6H4zM4 14h7v6H4zM15 14h5v6h-5z',
    // Out of a tray, and into it.
    export: 'M12 15V3M7 8l5-5 5 5M4 15v5h16v-5',
    import: 'M12 3v12M7 10l5 5 5-5M4 15v5h16v-5',
    // Three joined dots.
    share:
      'M18 8a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 22a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM8.6 13.5l6.8 4M15.4 6.5l-6.8 4',
    // A monitor on a stand: follow the device.
    system: 'M3 4h18v12H3zM8 20h8M12 16v4',
    // A sun.
    light:
      'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
    // A crescent moon.
    dark: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z',
    // A downward chevron: a drop-down opens.
    chevron: 'M6 9l6 6 6-6',
    // A tick: the chosen option.
    check: 'M5 12.5l4.5 4.5L19 7',
    // The Bench's modes and instruments, drawn as line icons like the rest.
    // A question mark in a circle: what is this?
    explain:
      'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.4M12 17h.01',
    // A multimeter: a body, its display and the selector dial.
    meter: 'M6 2h12v20H6zM9 5h6v4H9zM12 17.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z',
    // An oscilloscope screen with a sine wave.
    scope: 'M3 5h18v14H3zM5.5 12c1.5-4 3-4 4.5 0s3 4 4.5 0 2.5-4 4-1',
    // A square wave: digital signals.
    logic: 'M3 17h4V7h5v10h5V7h4',
    // A line chart on its axes.
    graphs: 'M4 4v16h16M7.5 15l3.5-4.5 3 3L19 7',
    // A terminal prompt.
    serial: 'M3 5h18v14H3zM7 10l3 2-3 2M12 15h5',
    // Messages both ways.
    network: 'M8 20V4M4 8l4-4 4 4M16 4v16M12 16l4 4 4-4',
    // A memory card with its contacts.
    sdCard: 'M8 3h7l4 4v14H5V6zM9 7v3M12 7v3M15 8v2',
    // A trophy.
    challenges: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8',
    // A soldering iron over its stand: take the Circuit apart and build it again.
    assembly: 'M20.5 7.5l-4-4-3 3 4 4zM13.5 6.5 7 13l4 4 6.5-6.5M9 15l-5 5M14 21h7',
    // A magnifying glass: look for the fault.
    diagnose: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 20 20',
    // A life ring: help.
    help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM5.6 5.6l3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6',
    // A keyboard.
    keyboard: 'M2 6h20v12H2zM6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10',
  };
</script>

<script lang="ts">
  interface Props {
    name: ToolIconName;
  }

  let { name }: Props = $props();
</script>

<svg class="icon-svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
  <path d={PATHS[name]} />
</svg>
