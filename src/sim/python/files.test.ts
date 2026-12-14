import { describe, expect, it } from 'vitest';
import { locate, type SourceFile } from '../mcu/files';
import { compilePython, createPythonMachine, type PythonMachine } from './index';
import { ALL_MODULES, FAKE_BOARD, FakePythonHost } from './testing';

/** Programs of several files and the REPL (#224, ADR-0083). */

function machineFor(files: readonly SourceFile[]): {
  machine: PythonMachine;
  host: FakePythonHost;
} {
  const compiled = compilePython(files, { modules: ALL_MODULES });
  if (!compiled.ok) throw new Error(compiled.errors.map((e) => e.message).join('\n'));
  const host = new FakePythonHost();
  const machine = createPythonMachine(compiled.program, host, FAKE_BOARD, ALL_MODULES, {
    instructionBudget: 1_000_000,
    userModules: compiled.modules,
    fileNames: files.map((f) => f.name),
  });
  return { machine, host };
}

/** Runs until the Program (or REPL command) ends or fails, at most `seconds`. */
function runOut(machine: PythonMachine, from = 0, seconds = 10) {
  let t = from;
  for (let i = 0; i < 10_000; i++) {
    const end = machine.run(t);
    if (end.type === 'end' || end.type === 'error') return end;
    t = end.resumeAt;
    if (t > from + seconds) break;
  }
  throw new Error('did not end');
}

const MAIN = `import mylib
from mylib import double

print(double(4))
print(mylib.counter())
print(mylib.counter())
print(mylib.NAME)
`;
const MYLIB = `NAME = 'mylib'
count = 0

def double(x):
    return x * 2

def counter():
    global count
    count += 1
    return count
`;

describe('Python Programs of several files (#224)', () => {
  it('[unit] import mylib and from mylib import x load the Program’s own files', () => {
    const { machine, host } = machineFor([
      { name: 'main.py', text: MAIN },
      { name: 'mylib.py', text: MYLIB },
    ]);
    expect(runOut(machine).type).toBe('end');
    expect(host.serial).toBe('8\n1\n2\nmylib\n');
  });

  it('[unit] gives each module its own globals: a function finds names in its own module', () => {
    const { machine, host } = machineFor([
      {
        name: 'main.py',
        text: "import a\nimport b\nname = 'main'\nprint(a.who(), b.who(), name)\n",
      },
      { name: 'a.py', text: "name = 'a'\ndef who():\n    return name\n" },
      { name: 'b.py', text: "name = 'b'\ndef who():\n    return name\n" },
    ]);
    runOut(machine);
    expect(host.serial).toBe('a b main\n');
  });

  it('[unit] runs a module once, however many times it is imported', () => {
    const { machine, host } = machineFor([
      { name: 'main.py', text: 'import once\nimport once\nfrom once import x\nprint(x)\n' },
      { name: 'once.py', text: "print('loading')\nx = 1\n" },
    ]);
    runOut(machine);
    expect(host.serial).toBe('loading\n1\n');
  });

  it('[unit] reports an import of a module that is neither the board’s nor the Program’s with file and line', () => {
    const result = compilePython(
      [
        { name: 'main.py', text: 'import mylib\n' },
        { name: 'mylib.py', text: 'x = 1\nimport nothere\n' },
      ],
      { modules: ALL_MODULES },
    );
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0]).toMatchObject({
      code: 'unknownModule',
      file: 'mylib.py',
      line: 2,
      data: { name: 'nothere' },
    });
  });

  it('[unit] reports a syntax error in a module with its file and line', () => {
    const result = compilePython([
      { name: 'main.py', text: 'import mylib\n' },
      { name: 'mylib.py', text: 'def f(:\n    pass\n' },
    ]);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0]).toMatchObject({ file: 'mylib.py', line: 1 });
  });

  it('[unit] reports a runtime error in a module with its file and line', () => {
    const files = [
      { name: 'main.py', text: 'import mylib\n\nmylib.broken()\n' },
      { name: 'mylib.py', text: 'def broken():\n    x = 1\n    return x / 0\n' },
    ];
    const { machine } = machineFor(files);
    const end = runOut(machine);
    expect(end.type).toBe('error');
    if (end.type !== 'error') return;
    expect(locate(files, end.error.line)).toEqual({ file: 'mylib.py', line: 3 });
  });

  it('[unit] keeps the importing line as the entry line while a module runs', () => {
    const files = [
      { name: 'main.py', text: 'x = 1\nimport slow\n' },
      { name: 'slow.py', text: 'import time\ntime.sleep(1)\n' },
    ];
    const { machine } = machineFor(files);
    const end = machine.run(0);
    expect(end.type).toBe('delay');
    expect(locate(files, machine.currentLine)).toEqual({ file: 'slow.py', line: 2 });
    expect(locate(files, machine.entryLine)).toEqual({ file: 'main.py', line: 2 });
  });

  it('[unit] a one-file Program compiles as before, with no file on its errors', () => {
    const result = compilePython([{ name: 'main.py', text: 'def f(:\n' }]);
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors[0]?.file).toBeUndefined();
  });
});

describe('the Python REPL (#224)', () => {
  /** Ends the Program, turns the REPL on, types `text` and runs what it makes. */
  function repl(
    files: readonly SourceFile[],
    ...typed: string[]
  ): { host: FakePythonHost; machine: PythonMachine } {
    const { machine, host } = machineFor(files);
    runOut(machine);
    machine.startRepl();
    let t = 1;
    for (const text of typed) {
      machine.replInput(text);
      while (machine.replPending) {
        runOut(machine, t);
        t += 1;
      }
    }
    return { host, machine };
  }
  const main = (text: string) => [{ name: 'main.py', text }];

  it('[unit] prints a prompt once the Program ends', () => {
    const { host } = repl(main("print('done')\n"));
    expect(host.serial).toBe('done\nType "help()" for more information.\n>>> ');
  });

  it('[unit] echoes each line and prints an expression’s repr', () => {
    const { host } = repl(main(''), '1 + 2\n', "'hi'\n", 'None\n');
    expect(host.serial.split('more information.\n')[1]).toBe(
      ">>> 1 + 2\n3\n>>> 'hi'\n'hi'\n>>> None\n>>> ",
    );
  });

  it('[unit] runs statements in the Program’s globals', () => {
    const { host } = repl(main('count = 41\n'), 'count += 1\n', 'count\n');
    expect(host.serial).toContain('>>> count += 1\n>>> count\n42\n>>> ');
  });

  it('[unit] can call the Program’s functions and use its modules', () => {
    const { host } = repl(
      [
        { name: 'main.py', text: 'import mylib\n' },
        { name: 'mylib.py', text: MYLIB },
      ],
      'mylib.double(21)\n',
      'from mylib import counter\n',
      'counter()\n',
    );
    expect(host.serial).toContain('mylib.double(21)\n42\n');
    expect(host.serial).toContain('counter()\n1\n');
  });

  it('[unit] runs a block: a line ending in a colon goes on until a blank line', () => {
    const { host } = repl(main(''), 'for i in range(3):\n', '    print(i)\n', '\n');
    expect(host.serial).toContain('>>> for i in range(3):\n...     print(i)\n... \n0\n1\n2\n>>> ');
  });

  it('[unit] defines a function over several lines, then calls it', () => {
    const { host } = repl(main(''), 'def sq(x):\n    return x * x\n\n', 'sq(7)\n');
    expect(host.serial).toContain('sq(7)\n49\n>>> ');
  });

  it('[unit] prints an error as a traceback and carries on', () => {
    const { host } = repl(main(''), 'nothing\n', '1 / 0\n', 'x = (\n', '5\n');
    expect(host.serial).toContain(
      `>>> nothing\nTraceback (most recent call last):\n  File "<stdin>", line 1\nNameError: name nothing isn't defined\n>>> `,
    );
    expect(host.serial).toContain('ZeroDivisionError');
    expect(host.serial).toContain('SyntaxError');
    expect(host.serial.endsWith('>>> 5\n5\n>>> ')).toBe(true);
  });

  it('[unit] names the Program file an error came from', () => {
    const { host } = repl(
      [
        { name: 'main.py', text: 'import mylib\n' },
        { name: 'mylib.py', text: 'def broken():\n    return 1 / 0\n' },
      ],
      'mylib.broken()\n',
    );
    expect(host.serial).toContain('File "mylib.py", line 2\nZeroDivisionError');
  });

  it('[unit] help() says how to use the REPL and lists the modules', () => {
    const { host } = repl(
      [
        { name: 'main.py', text: '' },
        { name: 'mylib.py', text: '' },
      ],
      'help()\n',
    );
    expect(host.serial).toContain('Python REPL');
    expect(host.serial).toContain('machine');
    expect(host.serial).toContain("Your Program's modules: mylib");
  });

  it('[unit] turns on after the Program stops with an error, with its names still there', () => {
    const { machine, host } = machineFor(main('x = 5\ny = 1 / 0\n'));
    expect(runOut(machine).type).toBe('error');
    machine.startRepl();
    machine.replInput('x\n');
    expect(machine.replPending).toBe(true);
    runOut(machine, 1);
    expect(host.serial).toContain('>>> x\n5\n>>> ');
  });

  it('[unit] waits for the end of a line before running it', () => {
    const { machine } = machineFor(main(''));
    runOut(machine);
    machine.startRepl();
    machine.replInput('1 +');
    expect(machine.replPending).toBe(false);
    machine.replInput(' 1\n');
    expect(machine.replPending).toBe(true);
  });
});
