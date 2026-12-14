/**
 * The ids, Pins and Settings of every known Board and Component definition:
 * the summary the save format needs to validate a Circuit. Derived from the
 * full definitions (electrical model, ratings) so there is one source of
 * truth; geometry joins them with #21.
 */
import { breadboard } from './breadboard';
import { perfboard } from './perfboard';
import { shieldBoards } from './starter-shields';
import { halfSizeBreadboard, miniBreadboard, stripboard } from './stripboard';
import { builtInComponents } from './builtins';
import { programLanguages } from './program';
import type {
  BoardLayout,
  FittedComponent,
  ProgramLanguage,
  SettingSchema,
  ShieldProfile,
} from './types';

export type { SettingSchema };

export interface ComponentDefinitionSummary {
  readonly id: string;
  readonly pins: readonly string[];
  readonly settings: Readonly<Record<string, SettingSchema>>;
  /** The Component runs a program saved with it (a microcontroller Board, #99). */
  readonly program: boolean;
  /** The languages its Program can be written in (ADR-0061). */
  readonly languages: readonly ProgramLanguage[];
  /** An IC socket (#290): a chip's Pins may share the Holes its Pins are in. */
  readonly socket: boolean;
  /** A crocodile clip lead (#290): each Pin is a clip that grips one Wire end. */
  readonly clips: boolean;
}

export interface BoardDefinitionSummary {
  readonly id: string;
  /** Where each Pad is, to check Pad references and Solder bridges (#104). */
  readonly layout: BoardLayout;
  /** A Shield's stacking-header joins (#267): Hole id → the board Pin it plugs into. */
  readonly shield?: ShieldProfile;
  /** #280 Shields: Components fitted to it, added with it. */
  readonly fitted?: readonly FittedComponent[];
  /** Its copper strips can take Track cuts (a stripboard, #268). */
  readonly trackCuts: boolean;
}

/** Every built-in Component. */
export const componentDefinitions: ReadonlyMap<string, ComponentDefinitionSummary> = new Map(
  builtInComponents.map((d) => [
    d.id,
    {
      id: d.id,
      pins: d.pins.map((p) => p.id),
      settings: d.settings,
      program: d.program !== undefined,
      languages: programLanguages(d),
      socket: d.socket === true,
      clips: d.clips === true,
    },
  ]),
);

export const boardDefinitions: ReadonlyMap<string, BoardDefinitionSummary> = new Map(
  [breadboard, perfboard, stripboard, halfSizeBreadboard, miniBreadboard, ...shieldBoards].map(
    (d) => [
      d.id,
      {
        id: d.id,
        layout: d.layout,
        trackCuts: d.trackCuts === true,
        ...(d.shield && { shield: d.shield }),
        ...(d.fitted && { fitted: d.fitted }),
      },
    ],
  ),
);
