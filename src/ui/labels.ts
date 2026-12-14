import { isLogicChannel, type Circuit } from '../model/circuit';
import type { Command, CommandType } from '../model/commands/commands';
import type { LoadErrorCode } from '../model/persistence/result';
import { definitions } from '../model';
import { m } from '../paraglide/messages.js';
import { text } from './componentText';
import { pinName } from './pinText';

/** The translated reason for each load error, used after "Couldn't import that file: …". */
export const loadErrorMessages: Record<LoadErrorCode, () => string> = {
  'malformed-json': m.load_error_malformed_json,
  'not-a-circuit': m.load_error_not_a_circuit,
  'newer-version': m.load_error_newer_version,
  'unsupported-version': m.load_error_unsupported_version,
  'migration-failed': m.load_error_migration_failed,
  'invalid-data': m.load_error_invalid_data,
  'unsafe-key': m.load_error_unsafe_key,
  'unknown-component': m.load_error_unknown_component,
  'unknown-board': m.load_error_unknown_board,
  'too-many-items': m.load_error_too_many_items,
  'broken-reference': m.load_error_broken_reference,
  'file-too-large': m.load_error_file_too_large,
  'corrupt-link': m.load_error_corrupt_link,
};

/** Names commands for the Undo/Redo buttons, e.g. "Undo import circuit". */
export const actionNames: Record<CommandType, () => string> = {
  replaceCircuit: m.action_replace_circuit,
  addBoard: m.action_add_board,
  removeBoard: m.action_remove_board,
  stackShield: m['action.stackShield'],
  addComponent: m.action_add_component,
  moveComponent: m.action_move_component,
  rotateComponent: m['action.rotateComponent'],
  movePin: m['action.movePin'],
  moveComponents: m['action.moveComponents'],
  rotateComponents: m['action.rotateComponents'],
  removeComponent: m.action_remove_component,
  removeComponents: m['action.removeComponents'],
  duplicateComponents: m['action.duplicateComponents'],
  buildStep: m['action.buildStep'],
  placeComponent: m.action_place_component,
  addWire: m.action_add_wire,
  editWire: m.action_edit_wire,
  removeWire: m.action_remove_wire,
  changeSetting: m.action_change_setting,
  setProgram: m['action.setProgram'],
  setProbe: m['action.setProbe'],
  solder: m['action.solder'],
  desolder: m['action.desolder'],
  addBridge: m['action.addBridge'],
  removeBridge: m['action.removeBridge'],
  setArena: m['action.setArena'],
  addCut: m['action.addCut'],
  removeCut: m['action.removeCut'],
};

/** The translated name of a Component definition (falls back to its id). */
export const componentName = (definitionId: string) =>
  definitions.component(definitionId)
    ? text(definitions.requireComponent(definitionId).nameKey)
    : definitionId;

export const boardName = (kind: string) =>
  definitions.board(kind) ? text(definitions.requireBoard(kind).nameKey) : kind;

/**
 * Names a command for the Undo/Redo buttons, with the Component when it can,
 * e.g. "place Resistor" (so the button reads "Undo place Resistor").
 */
export function actionName(command: Command, circuit: Circuit): string {
  const named = (id: string) => {
    const component = circuit.components.find((c) => c.id === id);
    return component ? (component.label ?? componentName(component.definitionId)) : undefined;
  };
  switch (command.type) {
    case 'placeComponent':
      return m['action.placeNamed']({ name: componentName(command.definitionId) });
    case 'setProbe':
      return isLogicChannel(command.channel) ? m['action.setLogicProbe']() : actionNames.setProbe();
    case 'moveComponent': {
      const name = named(command.componentId);
      return name ? m['action.moveNamed']({ name }) : actionNames.moveComponent();
    }
    case 'movePin': {
      const component = circuit.components.find((c) => c.id === command.componentId);
      const name = named(command.componentId);
      return component && name
        ? m['action.movePinNamed']({ name, pin: pinName(component.definitionId, command.pinId) })
        : actionNames.movePin();
    }
    case 'rotateComponent': {
      const name = named(command.componentId);
      return name ? m['action.rotateNamed']({ name }) : actionNames.rotateComponent();
    }
    case 'removeComponent': {
      const name = named(command.componentId);
      return name ? m['action.removeNamed']({ name }) : actionNames.removeComponent();
    }
    case 'moveComponents':
    case 'rotateComponents':
      return command.type === 'moveComponents'
        ? m['action.moveMany']({ count: command.moves.length })
        : m['action.rotateMany']({ count: command.moves.length });
    case 'removeComponents':
      return m['action.removeMany']({ count: command.componentIds.length });
    case 'duplicateComponents':
      return m['action.duplicateMany']({ count: command.components.length });
    case 'solder':
    case 'desolder': {
      const ids = new Set(
        command.type === 'solder'
          ? command.joints.map((j) => j.componentId)
          : (circuit.joints ?? [])
              .filter((j) => command.jointIds.includes(j.id))
              .map((j) => j.componentId),
      );
      const name = ids.size === 1 ? named([...ids][0]!) : undefined;
      if (!name) return actionNames[command.type]();
      return command.type === 'solder'
        ? m['action.solderNamed']({ name })
        : m['action.desolderNamed']({ name });
    }
    case 'editWire':
      return command.colour !== undefined && command.bendPoints === undefined
        ? m['action.recolourWire']()
        : actionNames.editWire();
    default:
      return actionNames[command.type]();
  }
}
