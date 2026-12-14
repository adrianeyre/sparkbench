/** Helpers for the microcontroller's tests. Not used by app code. */
import { compileProgram, type CompiledProgram } from './compiler';
import { Machine, type MachineOptions, type McuHost, type SliceEnd } from './machine';

/** A host that records every call (with its time) and lets tests set input levels. */
export class FakeHost implements McuHost {
  readonly calls: string[] = [];
  serial = '';
  digitalInputs = new Map<number, boolean>();
  analogInputs = new Map<number, number>();

  pinMode(pin: number, mode: string, time: number): void {
    this.calls.push(`pinMode ${pin} ${mode} @${time.toFixed(6)}`);
  }
  digitalWrite(pin: number, high: boolean, time: number): void {
    this.calls.push(`digitalWrite ${pin} ${high ? 'HIGH' : 'LOW'} @${time.toFixed(6)}`);
  }
  digitalRead(pin: number, time: number): boolean {
    this.calls.push(`digitalRead ${pin} @${time.toFixed(6)}`);
    return this.digitalInputs.get(pin) ?? false;
  }
  analogWrite(pin: number, value: number, time: number): void {
    this.calls.push(`analogWrite ${pin} ${value} @${time.toFixed(6)}`);
  }
  analogRead(pin: number, time: number): number {
    this.calls.push(`analogRead ${pin} @${time.toFixed(6)}`);
    return this.analogInputs.get(pin) ?? 0;
  }
  serialWrite(text: string, time: number): void {
    this.calls.push(`serial ${JSON.stringify(text)} @${time.toFixed(6)}`);
    this.serial += text;
  }
}

/** Compiles a program, failing loudly with its diagnostics. */
export function compile(source: string): CompiledProgram {
  const result = compileProgram(source);
  if (!result.ok) throw new Error(result.errors.map((e) => e.message).join('\n'));
  return result.program;
}

export interface RunResult {
  readonly host: FakeHost;
  readonly machine: Machine;
  readonly ends: SliceEnd[];
}

/** Runs a program for `seconds` of simulated time (or until a runtime error). */
export function runFor(
  source: string,
  seconds: number,
  options: MachineOptions & { host?: FakeHost; maxSlices?: number } = {},
): RunResult {
  const host = options.host ?? new FakeHost();
  const machine = new Machine(compile(source), host, options);
  const ends: SliceEnd[] = [];
  let t = 0;
  const maxSlices = options.maxSlices ?? 100_000;
  while (t < seconds && ends.length < maxSlices) {
    const end = machine.run(t);
    ends.push(end);
    if (end.type === 'error') break;
    t = end.resumeAt;
  }
  return { host, machine, ends };
}

/** Runs `body` inside `setup()` (after `globals`) and returns the Serial output. */
export function serialOf(body: string, globals = ''): string {
  const { host, ends } = runFor(`${globals}\nvoid setup() {\n${body}\n}\nvoid loop() {}\n`, 1e-3, {
    instructionBudget: 1_000_000,
  });
  const error = ends.find((e) => e.type === 'error');
  if (error?.type === 'error') throw new Error(error.error.message);
  return host.serial;
}

/** The lines printed with `Serial.println` by `body` in `setup()`. */
export function linesOf(body: string, globals = ''): string[] {
  return serialOf(body, globals).split('\r\n').slice(0, -1);
}
