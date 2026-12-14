import type { Topic } from '../../learning/content/types';
import { m } from '../../paraglide/messages.js';

/** Topic names (PRD §6.8). A static table keeps Paraglide's tree-shaking. */
export const TOPIC_NAMES: Readonly<Record<Topic, () => string>> = {
  basics: m['topic.basics'],
  resistors: m['topic.resistors'],
  'leds-and-diodes': m['topic.ledsAndDiodes'],
  capacitors: m['topic.capacitors'],
  'switches-and-buttons': m['topic.switchesAndButtons'],
  transistors: m['topic.transistors'],
  sensors: m['topic.sensors'],
  'op-amps-and-comparators': m['topic.opAmpsAndComparators'],
  '555-timer': m['topic.555Timer'],
  'logic-and-digital': m['topic.logicAndDigital'],
  'circuit-laws': m['topic.circuitLaws'],
  'microcontroller-boards': m['topic.microcontrollerBoards'],
  'screens-and-displays': m['topic.screensAndDisplays'],
  robots: m['topic.robots'],
  'power-supplies-and-batteries': m['topic.powerSuppliesAndBatteries'],
  'motors-and-movement': m['topic.motorsAndMovement'],
  'communication-and-wireless': m['topic.communicationAndWireless'],
  'thyristors-and-power-switching': m['topic.thyristorsAndPowerSwitching'],
  'sound-and-music': m['topic.soundAndMusic'],
  'household-wiring': m['topic.householdWiring'],
};

/** A line under a topic's name, for the topics that have one (#253). */
export const TOPIC_DESCRIPTIONS: Readonly<Partial<Record<Topic, () => string>>> = {
  'screens-and-displays': m['topic.screensAndDisplays.description'],
};
