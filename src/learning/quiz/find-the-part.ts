import type { FindThePartQuiz } from '../content/types';

/**
 * Find-the-part Quiz rules (#53): a question names a Component kind and the
 * learner clicks it. Only answers right first time, with no hint, score.
 */
export interface Attempt {
  /** Wrong clicks before the right one. */
  readonly wrong: number;
  readonly hinted: boolean;
}

export function scoreAttempts(attempts: readonly Attempt[]): number {
  return attempts.filter((a) => a.wrong === 0 && !a.hinted).length;
}

export type AnswerResult =
  | { readonly correct: true; readonly finished: boolean }
  | { readonly correct: false; readonly clickedKind: string | null };

/** One run through a find-the-part Quiz. */
export class FindThePartRound {
  readonly quiz: FindThePartQuiz;
  #index = 0;
  #wrong = 0;
  #hinted = false;
  readonly #attempts: Attempt[] = [];

  constructor(quiz: FindThePartQuiz) {
    this.quiz = quiz;
  }

  get index(): number {
    return this.#index;
  }

  get finished(): boolean {
    return this.#index >= this.quiz.questions.length;
  }

  /** The Component id that answers the current question. */
  get answer(): string | undefined {
    return this.quiz.questions[this.#index]?.answer;
  }

  /** The kind (definition id) the current question asks for. */
  get askedKind(): string | undefined {
    const answer = this.answer;
    return this.quiz.circuit.components.find((c) => c.id === answer)?.definitionId;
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

  get total(): number {
    return this.quiz.questions.length;
  }

  /** The hint highlights the area; the answer then doesn't score. */
  useHint(): void {
    if (!this.finished) this.#hinted = true;
  }

  /**
   * Clicking a Component: right moves on to the next question; wrong says
   * what was clicked (a kind, or null for empty space).
   */
  answerWith(componentId: string | null): AnswerResult {
    if (this.finished) return { correct: false, clickedKind: null };
    if (componentId !== null && componentId === this.answer) {
      this.#attempts.push({ wrong: this.#wrong, hinted: this.#hinted });
      this.#index += 1;
      this.#wrong = 0;
      this.#hinted = false;
      return { correct: true, finished: this.finished };
    }
    this.#wrong += 1;
    const clicked = this.quiz.circuit.components.find((c) => c.id === componentId);
    return { correct: false, clickedKind: clicked?.definitionId ?? null };
  }
}
