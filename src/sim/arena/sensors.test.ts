import { beforeAll, describe, expect, it } from 'vitest';
import {
  DEFAULT_ARENA,
  ROBOT_CHASSIS,
  microcontroller,
  robotChassis,
  type ArenaDescription,
  type ArenaObstacle,
} from '../../model';
import type { DigitalMessage } from '../digital';
import { Run } from '../run';
import { R, V } from '../testing/elements';
import { partsNetlist, type Part } from '../testing/parts';
import { loadArenaPhysics } from './loader';
import { measureDistance, sonarRay } from './sensors';
import type { ArenaWorldFactory, RobotPose } from './types';

/**
 * The Robot chassis' sensors in an Arena Run (#209, ADR-0076): the head's
 * ultrasonic sensor measures along a ray cast through the Arena, and the bump
 * switches close while their levers touch an obstacle. Real Rapier, in Node,
 * driven by the real solver.
 */
let createWorld: ArenaWorldFactory;
beforeAll(async () => {
  createWorld = await loadArenaPhysics();
});

const { head, sonar } = ROBOT_CHASSIS;
/** How far ahead of the chassis' middle the sensor's faces are (m), facing −z. */
const FACE = -(head.z - sonar.ahead) / 1000;

/** A box `height` m tall whose near face is `ahead` m in front of the sensor's faces. */
function wallAhead(id: string, ahead: number, height = 0.3): ArenaObstacle {
  const depth = 0.1;
  return {
    id,
    kind: 'box',
    position: { x: 0, y: 0, z: -(FACE + ahead + depth / 2) },
    size: { x: 2, y: height, z: depth },
    rotation: 0,
  };
}

/** A wall to the robot's left (−x), its near face `away` m from the chassis' middle line. */
function wallLeft(id: string, away: number): ArenaObstacle {
  const depth = 0.1;
  return {
    id,
    kind: 'box',
    position: { x: -(away + depth / 2), y: 0, z: 0 },
    size: { x: depth, y: 0.3, z: 2 },
    rotation: 0,
  };
}

const arenaWith = (obstacles: readonly ArenaObstacle[], heading = 0): ArenaDescription => ({
  floor: { grip: 'wood', size: { x: 4, z: 4 } },
  obstacles,
  start: { x: 0, z: 0, heading },
});

const serialText = (messages: readonly DigitalMessage[]) =>
  messages.map((m) => (m.type === 'serial' ? m.text : '')).join('');

/**
 * A board that points the head at `angle` and pings the sensor every 60 ms,
 * printing what it measures (cm), with the motors unwired.
 */
function pingingRobot(angle: number, arena: ArenaDescription): Run {
  const board: Part = {
    id: 'mcu',
    definition: microcontroller,
    pins: { GND: '0', GND2: '0', '5V': '5v', D9: 'sig', D10: 'trig', D11: 'echo' },
    program: `#include <Servo.h>
Servo head;
void setup() {
  Serial.begin(9600);
  pinMode(10, OUTPUT);
  pinMode(11, INPUT);
  head.attach(9);
  head.write(${angle});
}
void loop() {
  digitalWrite(10, LOW);
  delayMicroseconds(2);
  digitalWrite(10, HIGH);
  delayMicroseconds(10);
  digitalWrite(10, LOW);
  unsigned long us = pulseIn(11, HIGH);
  Serial.println(us / 58.0);
  delay(60);
}
`,
  };
  const robot: Part = {
    id: 'robot',
    definition: robotChassis,
    pins: {
      leftPlus: '0',
      leftMinus: '0',
      rightPlus: '0',
      rightMinus: '0',
      servoSignal: 'sig',
      servoPower: '5v',
      servoGround: '0',
      sonarVcc: '5v',
      sonarTrig: 'trig',
      sonarEcho: 'echo',
      sonarGnd: '0',
      bumpLeftCom: '0',
      bumpLeftNo: '0',
      bumpRightCom: '0',
      bumpRightNo: '0',
    },
  };
  return new Run(partsNetlist([board, robot]), {
    arena: { spec: { arena, robots: [{ componentId: 'robot', mass: 600 }] }, createWorld },
  });
}

/** Runs to `seconds`; the last pose, and the last distance the program printed (cm). */
function measure(run: Run, seconds: number): { pose: RobotPose; printed: number } {
  const { samples } = run.advance(seconds, undefined, { exact: true });
  const lines = serialText(run.takeMessages().messages).trim().split(/\s+/);
  return { pose: samples.at(-1)!.robots!['robot']!, printed: Number(lines.at(-1)) };
}

describe('the ultrasonic sensor in the Arena (#209)', () => {
  it('[unit] with the head straight and a wall 50 cm ahead, the sensor measures 50 cm', () => {
    const run = pingingRobot(90, arenaWith([wallAhead('wall', 0.5)]));
    const { pose, printed } = measure(run, 0.6);
    expect(run.faults).toEqual([]);
    expect(pose.distance).not.toBeNull();
    expect(Math.abs(pose.distance! - 50)).toBeLessThan(1);
    // The program's pulseIn on the echo agrees: the Arena replaced the distance Stimulus.
    expect(Math.abs(printed - 50)).toBeLessThan(1.5);
    run.dispose();
  });

  it('[unit] turning the head 90° measures the side obstacle instead', () => {
    const arena = arenaWith([wallAhead('ahead', 0.5), wallLeft('side', 0.3)]);
    const straight = pingingRobot(90, arena);
    expect(Math.abs(measure(straight, 0.6).printed - 50)).toBeLessThan(1.5);
    straight.dispose();

    const turned = pingingRobot(180, arena);
    const { pose, printed } = measure(turned, 0.8);
    // Looking left, the faces are `sonar.ahead` towards the side wall.
    const side = (0.3 - sonar.ahead / 1000) * 100;
    expect(pose.headAngle).toBeCloseTo(180, 0);
    expect(Math.abs(pose.distance! - side)).toBeLessThan(1);
    expect(Math.abs(printed - side)).toBeLessThan(1.5);
    turned.dispose();
  });

  it('[unit] an obstacle lower than the sensor is not measured', () => {
    // A 3 cm block 50 cm ahead, under the sensor (54 mm up), and a wall 1 m ahead.
    const low = pingingRobot(90, arenaWith([wallAhead('block', 0.5, 0.03), wallAhead('wall', 1)]));
    const { pose, printed } = measure(low, 0.6);
    expect(Math.abs(pose.distance! - 100)).toBeLessThan(1);
    expect(Math.abs(printed - 100)).toBeLessThan(2);
    low.dispose();

    // The same block 10 cm tall is in the sensor's way.
    const tall = pingingRobot(90, arenaWith([wallAhead('block', 0.5, 0.1), wallAhead('wall', 1)]));
    expect(Math.abs(measure(tall, 0.6).pose.distance! - 50)).toBeLessThan(1);
    tall.dispose();
  });

  it('[unit] with nothing within 400 cm the echo times out, as a real HC-SR04 does', () => {
    const run = pingingRobot(90, {
      ...DEFAULT_ARENA,
      floor: { grip: 'wood', size: { x: 12, z: 12 } },
    });
    const { pose, printed } = measure(run, 0.6);
    expect(pose.distance).toBeNull();
    // The 38 ms time-out, ÷ 58: far past 400 cm.
    expect(printed).toBeGreaterThan(600);
    run.dispose();
  });

  it('a ramp counts, and an obstacle closer than 2 cm reads as 2 cm', () => {
    const world = createWorld({
      arena: arenaWith([wallAhead('touching', 0.005)]),
      robots: [{ componentId: 'robot', mass: 600 }],
    });
    const pose = world.pose('robot');
    expect(measureDistance(world, sonarRay(pose.position, pose.rotation, 90))).toBe(2);
    world.free();

    // A ramp rising away from the robot, its foot 30 cm ahead: the ray meets its
    // slope where it is as high as the sensor, 45% of the way up its 50 cm.
    const ramp = createWorld({
      arena: arenaWith([
        {
          id: 'ramp',
          kind: 'ramp',
          position: { x: 0, y: 0, z: -(FACE + 0.3 + 0.25) },
          size: { x: 0.6, y: 0.12, z: 0.5 },
          rotation: 180,
        },
      ]),
      robots: [{ componentId: 'robot', mass: 600 }],
    });
    const at = ramp.pose('robot');
    const cm = measureDistance(ramp, sonarRay(at.position, at.rotation, 90));
    expect(Math.abs(cm! - (30 + (50 * sonar.height) / 120))).toBeLessThan(1);
    ramp.free();
  });
});

/** A robot driven straight at 6 V with each bump switch pulling its own Node down through 10 kΩ. */
function bumpingRobot(arena: ArenaDescription): Run {
  const netlist = partsNetlist(
    [
      {
        id: 'robot',
        definition: robotChassis,
        pins: {
          leftPlus: 'm',
          leftMinus: '0',
          rightPlus: 'm',
          rightMinus: '0',
          bumpLeftCom: 'bl',
          bumpLeftNo: '0',
          bumpRightCom: 'br',
          bumpRightNo: '0',
        },
      },
    ],
    [
      V('VM', 'm', '0', 6),
      V('V5', '5v', '0', 5),
      R('RL', '5v', 'bl', 10e3),
      R('RR', '5v', 'br', 10e3),
    ],
  );
  return new Run(netlist, {
    arena: { spec: { arena, robots: [{ componentId: 'robot', mass: 600 }] }, createWorld },
  });
}

describe('the bump switches in the Arena (#209)', () => {
  it('[unit] driving into a wall closes the bump switch on that side', () => {
    // Turned 15° to the right, the robot's front-left corner reaches the wall first.
    const run = bumpingRobot(arenaWith([wallAhead('wall', 0.2)], -15));
    const { samples } = run.advance(2.5, undefined, { exact: true });
    expect(run.faults).toEqual([]);
    const first = samples.findIndex((s) => s.robots!['robot']!.bumps.left);
    expect(first).toBeGreaterThan(0);
    const at = samples[first]!;
    expect(at.robots!['robot']!.bumps.right).toBe(false);
    // Before it got there, both were open and the Nodes high.
    expect(samples[0]!.robots!['robot']!.bumps).toEqual({ left: false, right: false });
    expect(samples[0]!.nodeVoltages['bl']).toBeGreaterThan(4.9);
    // Closed, the switch pulls its Node to 0 V; the other side's stays high.
    const next = samples[Math.min(first + 2, samples.length - 1)]!;
    expect(next.nodeVoltages['bl']).toBeLessThan(0.1);
    expect(at.nodeVoltages['br']).toBeGreaterThan(4.9);
    expect(run.takeCollisions().some((c) => c.part === 'bumpLeft' && c.obstacle === 'wall')).toBe(
      true,
    );
    run.dispose();
  });

  it('ignores the page’s bump and distance Stimuli during an Arena Run', () => {
    const run = bumpingRobot(arenaWith([]));
    run.setStimulus('robot', 'bumpLeft', true);
    const { samples } = run.advance(0.1, undefined, { exact: true });
    expect(samples.at(-1)!.nodeVoltages['bl']).toBeGreaterThan(4.9);
    expect(samples.at(-1)!.robots!['robot']!.bumps.left).toBe(false);
    run.dispose();
  });
});
