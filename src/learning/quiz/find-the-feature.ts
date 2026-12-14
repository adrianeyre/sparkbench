import type { BoardFeature, ComponentDefinition } from '../../model';
import { scoreAttempts, type Attempt } from './find-the-part';

/**
 * Find the part on a board (#182): each question names a Board feature and
 * the learner clicks it on the board's 3D model. Every feature is asked
 * about, in the definition's order. As in find-the-part (#53), only answers
 * right first time with no hint score, and Exam mode hides the hint.
 */
export function featureQuestions(definition: ComponentDefinition): readonly BoardFeature[] {
  return definition.boardBody?.features ?? [];
}

export type FeatureAnswer =
  | { readonly correct: true; readonly feature: BoardFeature; readonly finished: boolean }
  | { readonly correct: false; readonly clicked: BoardFeature | null };

export class FindTheFeatureRound {
  readonly questions: readonly BoardFeature[];
  #index = 0;
  #wrong = 0;
  #hinted = false;
  readonly #attempts: Attempt[] = [];

  constructor(definition: ComponentDefinition) {
    this.questions = featureQuestions(definition);
  }

  get index(): number {
    return this.#index;
  }

  get total(): number {
    return this.questions.length;
  }

  get finished(): boolean {
    return this.#index >= this.questions.length;
  }

  /** The feature the current question asks for. */
  get asked(): BoardFeature | undefined {
    return this.questions[this.#index];
  }

  get hinted(): boolean {
    return this.#hinted;
  }

  get score(): number {
    return scoreAttempts(this.#attempts);
  }

  /** Each answered question: right first time, with no hint, or not. */
  get results(): readonly boolean[] {
    return this.#attempts.map((a) => a.wrong === 0 && !a.hinted);
  }

  /** The hint highlights the area; the answer then doesn't score. */
  useHint(): void {
    if (!this.finished) this.#hinted = true;
  }

  answerWith(featureId: string | null): FeatureAnswer {
    const asked = this.asked;
    if (!asked) return { correct: false, clicked: null };
    if (featureId === asked.id) {
      this.#attempts.push({ wrong: this.#wrong, hinted: this.#hinted });
      this.#index += 1;
      this.#wrong = 0;
      this.#hinted = false;
      return { correct: true, feature: asked, finished: this.finished };
    }
    this.#wrong += 1;
    return { correct: false, clicked: this.questions.find((f) => f.id === featureId) ?? null };
  }
}
