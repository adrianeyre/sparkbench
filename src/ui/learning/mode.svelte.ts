import { readStored, writeStored } from '../storage';

const KEY = 'sparkbench.learning.mode';

/**
 * Practice or exam mode (#52). Exam mode hides Ghost hints and hint text in
 * Missions and Challenges; checks still run. A small setting, so localStorage.
 */
class LearningMode {
  exam = $state(readStored(KEY) === 'exam');

  setExam(exam: boolean): void {
    this.exam = exam;
    writeStored(KEY, exam ? 'exam' : 'practice');
  }
}

export const learningMode = new LearningMode();
