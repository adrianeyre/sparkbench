/**
 * The steps of the loads that show a stepped progress bar, with what each step is doing.
 * A view keeps a step number from 1 and passes `steps.length` and `steps[step - 1]()` to
 * `LoadingIndicator`.
 */
import { m } from '../../paraglide/messages.js';

/** A 3D view (the Bench, a Board close-up, the Arena): download, start, build. */
export const SCENE_STEPS: readonly (() => string)[] = [
  m['loading.step.engine'],
  m['loading.step.graphics'],
  m['loading.step.scene'],
];

/** The 3D PCB preview: download, start (it builds as soon as it starts). */
export const PREVIEW_STEPS: readonly (() => string)[] = [
  m['loading.step.engine'],
  m['loading.step.graphics'],
];

/** A Lesson, Quiz, Mission sheet or Challenge: download the content code, then read it. */
export const CONTENT_STEPS: readonly (() => string)[] = [
  m['loading.step.content'],
  m['loading.step.prepare'],
];
