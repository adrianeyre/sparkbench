/** Backfill Quizzes: #300 Household wiring, the breadboard parts (ADR-0099). */
import type { BoardSpec, QuizSpec } from '../../types';
import { part, res } from '../../../templates/specs/parts';
import { across, through } from '../helpers';

const dc = (voltage: number): BoardSpec['supply'] => ({ def: 'dc-supply', settings: { voltage } });

export const HOUSEHOLD: readonly QuizSpec[] = [
  {
    id: 'fuse-and-filter-sums',
    type: 'predict-output',
    topic: 'household-wiring',
    title: 'Fuse and filter sums',
    summary:
      'Fuses barely get in the way, and a charged X2 capacitor takes no current. Work out each reading. Never work on real mains: this is a simulation.',
    questions: [
      {
        id: 'blade-fuse-current',
        question:
          'A blade fuse is in series with a 470 Ω resistor across 9 V. What current flows through the fuse?',
        explain:
          'A fuse has almost no resistance, so the 470 Ω decides. I = V ÷ R = 9 V ÷ 470 Ω, about 0.019 A. That is far below the blade fuse’s rating, so it stays whole.',
        board: {
          supply: dc(9),
          parts: [
            part('fuse', 'blade-fuse', { '1': '+', '2': 'mid' }, { rating: 2 }),
            res('load', 'mid', '-', 470),
          ],
        },
        target: through('blade-fuse'),
        byHand: 9 / 470,
      },
      {
        id: 'resettable-fuse-current',
        question:
          'A resettable fuse is in series with a 100 Ω resistor across 5 V. What current flows through it?',
        explain:
          'The resettable fuse has about 0.5 Ω, so the total is 100.5 Ω. I = 5 V ÷ 100.5 Ω, about 0.05 A. That is well under its 0.5 A rating, so it does not trip.',
        board: {
          supply: dc(5),
          parts: [
            part('fuse', 'resettable-fuse', { '1': '+', '2': 'mid' }, { rating: 0.5 }),
            res('load', 'mid', '-', 100),
          ],
        },
        target: through('resettable-fuse'),
        byHand: 5 / 100.5,
      },
      {
        id: 'resettable-fuse-drop',
        question:
          'A resettable fuse set to 1 A is in series with a 100 Ω resistor across 5 V. What voltage is across the fuse?',
        explain:
          'The total is 100 + 0.5 = 100.5 Ω, so the current is 5 ÷ 100.5, about 0.05 A. The fuse’s 0.5 Ω drops 0.05 × 0.5, about 0.025 V: a small drop, but not nothing.',
        board: {
          supply: dc(5),
          parts: [
            part('fuse', 'resettable-fuse', { '1': '+', '2': 'mid' }, { rating: 1 }),
            res('load', 'mid', '-', 100),
          ],
        },
        target: across('resettable-fuse'),
        byHand: (5 / 100.5) * 0.5,
      },
      {
        id: 'x2-charged',
        question:
          'An X2 safety capacitor is across the lower of two resistors, 1 kΩ above 2 kΩ, from 9 V. What is its voltage once charged?',
        explain:
          'Once charged, the capacitor takes no current, so the divider works as normal. The 2 kΩ gets two thirds of 9 V: 6 V.',
        board: {
          supply: dc(9),
          parts: [
            res('top', '+', 'mid', 1000),
            res('bottom', 'mid', '-', 2000),
            part(
              'capacitor',
              'x2-safety-capacitor',
              { '1': 'mid', '2': '-' },
              { capacitance: 100e-9 },
            ),
          ],
        },
        target: across('x2-safety-capacitor'),
        byHand: 6,
      },
    ],
  },
];
