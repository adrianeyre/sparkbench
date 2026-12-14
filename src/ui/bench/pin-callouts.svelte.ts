import { missionState } from '../learning/mission.svelte';
import { readStored, writeStored } from '../storage';
import { calloutsShown, toggleCallouts } from './pin-callout-view';

const KEY = 'sparkbench.pinCallouts';

/**
 * Pin callouts (#252): a Bench aid that labels each wired board Pin with its
 * name in code. View state only (ADR-0037): never part of the Circuit, its
 * save or share format or the undo history. The learner's choice is
 * remembered on this device; a Mission Step can switch it on for that Step.
 */
class PinCalloutsView {
  chosen = $state(readStored(KEY) === 'on');
  #dismissedStep = $state<string | null>(null);

  /** Callouts show on the Bench and as net labels in the Schematic. */
  get shown(): boolean {
    return calloutsShown(this.chosen, missionState.pinCalloutsStep, this.#dismissedStep);
  }

  toggle(): void {
    const next = toggleCallouts(this.chosen, missionState.pinCalloutsStep, this.#dismissedStep);
    this.chosen = next.chosen;
    this.#dismissedStep = next.dismissedStep;
    writeStored(KEY, next.chosen ? 'on' : 'off');
  }
}

export const pinCalloutsView = new PinCalloutsView();
