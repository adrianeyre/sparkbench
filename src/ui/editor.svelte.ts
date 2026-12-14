import { createDefaultCircuit } from '../model/circuit';
import { createHistory } from '../model/commands/history';
import { randomId } from '../model/ids';
import { createCircuitStore } from '../model/store';
import { CircuitState } from './circuit-state.svelte';

/** The app's single Circuit store and command history, read reactively through CircuitState (#17). */
const store = createCircuitStore(createDefaultCircuit(randomId));
export const editor = new CircuitState(store, createHistory(store));
