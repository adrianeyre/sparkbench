import { SerialPlot } from './serial-plot';
import type { SerialMonitor } from './serial.svelte';

/**
 * The Serial plotter's state (#250) as Svelte state. It is created the first
 * time the plotter is shown (it loads lazily with it), starts from the lines
 * the Serial monitor already holds, then reads the same messages. Like the
 * Serial monitor's output, the plot belongs to the Run: a new Run or Reset
 * clears it, and so does its Clear button.
 */
export class SerialPlotState {
  readonly plot = new SerialPlot();
  /** Bumped when points are added or cleared, so the chart redraws. */
  revision = $state(0);

  constructor(serial: SerialMonitor) {
    for (const line of serial.lines) {
      const board = this.plot.board(line.component);
      if (line.complete) board.line(line.text, line.time);
      else board.seed(line.text, line.time);
    }
    serial.onMessages((event) => {
      if (event.type === 'clear') this.clear();
      else if (this.plot.append(event.messages)) this.revision += 1;
    });
  }

  clear(): void {
    this.plot.clear();
    this.revision += 1;
  }
}

const states = new WeakMap<SerialMonitor, SerialPlotState>();

/** The one plotter state for a Serial monitor, kept while the panel is closed. */
export function serialPlotFor(serial: SerialMonitor): SerialPlotState {
  let state = states.get(serial);
  if (!state) {
    state = new SerialPlotState(serial);
    states.set(serial, state);
  }
  return state;
}
