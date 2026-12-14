import {
  BUMP_STIMULI,
  ROBOT_CHASSIS,
  ROBOT_MOTORS,
  ROBOT_SIDES,
  motorPrimitive,
  type ElectricalElement,
  type ElectricalNetlist,
  type RobotMotorModel,
  type RobotSide,
} from '../../model';
import type { TransientSimulation } from '../transient';
import { channelStimuli, lineSensorStimuli, readChannel } from './line-sensing';
import { motionSensorStimuli, readMotionSensor } from './motion-sensing';
import { BumpContacts, NO_ECHO, measureDistance, sonarRay } from './sensors';
import {
  PHYSICS_STEP,
  type ArenaPhysicsWorld,
  type ArenaRobot,
  type ArenaRunSpec,
  type CollisionEvent,
  type Quaternion,
  type RobotPose,
  type RobotPoses,
} from './types';

/**
 * Couples a Run's solver to the Arena physics, both ways (ADR-0066).
 *
 * In an Arena Run each Robot chassis motor loses its rotor model (the
 * capacitor J/k² and resistor k²/b that stand for inertia and friction):
 * its back-EMF becomes a voltage source the physics sets. The solver lands
 * on every 1 ms boundary; there the motor's current averaged over the last
 * step (so PWM faster than 1 kHz is averaged) gives the wheel torque through
 * the gearbox, the physics steps, and the wheel speed it returns sets the
 * back-EMF for the next step: k · N · ω, ramped so it never jumps. The
 * rotor's inertia is in the wheel's (see `physics-world.ts`); its friction is
 * a drag torque here, so a wheel in the air spins as fast as on the Bench.
 * Each chassis's constants (k, N, b) are those of the motors its `motors`
 * Setting fits, TT or N20 (ADR-0095 amendment); an N20's encoder reads the
 * back-EMF source, so it counts the wheel the physics turns.
 *
 * After each step the robots' sensors are read from the world (#209,
 * ADR-0076): the head's ultrasonic distance (a ray cast the way the servo
 * points) and the bump switches (their levers touching an obstacle). They
 * replace the distance and bump Stimuli for the rest of the Run. Line sensors
 * mounted under a chassis look down at the floor and its markings the same
 * way (#236, ADR-0090), replacing their reflectance or distance Stimuli.
 * IMUs, compasses and time-of-flight sensors riding on a chassis read its
 * tilt, turning rate, heading and a ray ahead (#239), quietly, as the
 * ultrasonic distance is: the chip reads them when the board asks.
 */

/** The Stimuli the Arena's sensors set, which the page's Stimuli no longer reach. */
const SENSED = new Set(['distance', ...Object.values(BUMP_STIMULI)]);

/** An Arena Run's open circuit in place of the rotor's friction resistor (Ω). */
const OPEN = 1e12;

const elementId = (robot: string, side: RobotSide, part: 'emf' | 'friction') =>
  `${robot}/${motorPrimitive(side, part)}`;

/** The netlist with each robot's rotor models replaced by back-EMF sources (0 V at rest). */
export function arenaNetlist(
  netlist: ElectricalNetlist,
  robots: readonly ArenaRobot[],
): ElectricalNetlist {
  const emf = new Set<string>();
  const friction = new Set<string>();
  for (const { componentId } of robots)
    for (const side of ROBOT_SIDES) {
      emf.add(elementId(componentId, side, 'emf'));
      friction.add(elementId(componentId, side, 'friction'));
    }
  const elements = netlist.elements.map((e): ElectricalElement => {
    if (emf.has(e.id) && e.kind === 'capacitor') {
      const { capacitance: _c, initialVoltage: _v, ...rest } = e;
      void _c;
      void _v;
      return { ...rest, kind: 'voltageSource', voltage: 0 };
    }
    if (friction.has(e.id) && e.kind === 'resistor') return { ...e, resistance: OPEN };
    return e;
  });
  return { ...netlist, elements };
}

interface MotorState {
  readonly robot: string;
  readonly side: RobotSide;
  readonly emf: string;
  /** The chassis's motor model. */
  readonly model: RobotMotorModel;
  /** ∫ i dt since the last boundary, and where it got to. */
  charge: number;
  lastTime: number;
  lastCurrent: number;
}

export class ArenaCoupling {
  readonly world: ArenaPhysicsWorld;
  private readonly robots: readonly ArenaRobot[];
  private readonly motors: MotorState[];
  private nextBoundary = PHYSICS_STEP;
  private intervalStart = 0;
  private steps = 0;
  /** Poses at each boundary since the last take: the physics state at that time. */
  private log: { time: number; poses: RobotPoses }[] = [];
  private collisions: CollisionEvent[] = [];
  private readonly contacts = new BumpContacts();
  /** Each robot's pose and what its sensors read, at the latest boundary. */
  private readonly sensed = new Map<string, RobotPose>();
  private readonly lines: Pick<ArenaRunSpec, 'arena' | 'lineSensors'> | null;
  /** Each line sensor's Stimuli the Arena sets, by Component id. */
  private readonly lineStimuli: ReadonlyMap<string, ReadonlySet<string>>;
  /** What each line sensor's Stimuli were last set to, by `component/stimulus`. */
  private readonly lineValues = new Map<string, number>();
  /** The motion sensors on the robots (#239), and each one's Stimuli the Arena sets. */
  private readonly motion: NonNullable<ArenaRunSpec['motionSensors']>;
  private readonly motionStimuli: ReadonlyMap<string, ReadonlySet<string>>;
  /** Each robot's rotation at the last boundary, for the IMUs' turning rates. */
  private readonly lastRotation = new Map<string, Quaternion>();

  constructor(
    world: ArenaPhysicsWorld,
    robots: readonly ArenaRobot[],
    lines?: Pick<ArenaRunSpec, 'arena' | 'lineSensors' | 'motionSensors'>,
  ) {
    this.world = world;
    this.robots = robots;
    const mounted = (lines?.lineSensors ?? []).filter((s) =>
      robots.some((r) => r.componentId === s.robot),
    );
    this.lines = lines && mounted.length > 0 ? { arena: lines.arena, lineSensors: mounted } : null;
    this.lineStimuli = new Map(mounted.map((s) => [s.componentId, new Set(lineSensorStimuli(s))]));
    this.motion = (lines?.motionSensors ?? []).filter((s) =>
      robots.some((r) => r.componentId === s.robot),
    );
    this.motionStimuli = new Map(
      this.motion.map((s) => [s.componentId, new Set(motionSensorStimuli(s))]),
    );
    this.motors = robots.flatMap(({ componentId, motors }) =>
      ROBOT_SIDES.map((side) => ({
        robot: componentId,
        side,
        emf: elementId(componentId, side, 'emf'),
        model: ROBOT_MOTORS[motors ?? 'tt'],
        charge: 0,
        lastTime: 0,
        lastCurrent: 0,
      })),
    );
    this.sense(null);
    this.log.push({ time: 0, poses: this.poses() });
  }

  /** Call once the solver has its operating point at t = 0. */
  start(sim: TransientSimulation): void {
    for (const motor of this.motors) motor.lastCurrent = sim.branchCurrent(motor.emf);
    this.sense(sim, true);
    this.log[0] = { time: 0, poses: this.poses() };
    sim.landOn(this.nextBoundary);
  }

  /** True for a Stimulus the Arena's sensors set on this robot (#209), not the page. */
  senses(component: string, stimulus: string): boolean {
    if (this.lineStimuli.get(component)?.has(stimulus)) return true;
    if (this.motionStimuli.get(component)?.has(stimulus)) return true;
    return SENSED.has(stimulus) && this.robots.some((r) => r.componentId === component);
  }

  /**
   * Reads each mounted line sensor's channels from the floor under it and
   * sets their Stimuli, as a change only when a value moves (or at the
   * start, `always`), so a robot standing still costs the solver nothing.
   */
  private senseLines(sim: TransientSimulation, always: boolean): void {
    if (!this.lines) return;
    const { arena, lineSensors = [] } = this.lines;
    for (const sensor of lineSensors) {
      const pose = this.world.pose(sensor.robot);
      for (const channel of sensor.channels) {
        const reading = readChannel(this.world, arena, pose, sensor, channel);
        for (const [stimulus, value] of Object.entries(channelStimuli(channel, reading))) {
          const key = `${sensor.componentId}/${stimulus}`;
          const before = this.lineValues.get(key);
          if (!always && before !== undefined && Math.abs(before - value) < 1e-6) continue;
          this.lineValues.set(key, value);
          sim.apply({ type: 'stimulus', component: sensor.componentId, stimulus, value });
        }
      }
    }
  }

  /**
   * Reads each robot's sensors from the world and passes them to the solver:
   * the distance quietly (the sensor reads it only when it pings), a bump
   * switch as a Stimulus change when it opens or closes (or at the start,
   * `always`).
   */
  private sense(sim: TransientSimulation | null, always = false): void {
    for (const { componentId: id } of this.robots) {
      const pose = this.world.pose(id);
      const angle = sim?.blockReport(`${id}/servo`)?.angle;
      const servo = typeof angle === 'number' ? angle : ROBOT_CHASSIS.headForward;
      const distance = measureDistance(this.world, sonarRay(pose.position, pose.rotation, servo));
      const bumps = this.contacts.closed(id);
      const before = this.sensed.get(id)?.bumps;
      this.sensed.set(id, { ...pose, distance, bumps });
      if (!sim) continue;
      sim.sense(id, 'distance', distance ?? NO_ECHO);
      for (const side of ROBOT_SIDES)
        if (always || bumps[side] !== before?.[side])
          sim.apply({
            type: 'stimulus',
            component: id,
            stimulus: BUMP_STIMULI[side],
            value: bumps[side],
          });
    }
    if (sim) {
      this.senseLines(sim, always);
      this.senseMotion(sim);
    }
  }

  /**
   * Reads each motion sensor from its chassis's pose and the world (#239)
   * and sets its Stimuli quietly: the chip reads them when the board asks.
   */
  private senseMotion(sim: TransientSimulation): void {
    const rotations = new Map<string, Quaternion>();
    for (const sensor of this.motion) {
      const pose = this.world.pose(sensor.robot);
      rotations.set(sensor.robot, pose.rotation);
      const before = this.lastRotation.get(sensor.robot) ?? pose.rotation;
      const values = readMotionSensor(this.world, sensor, pose, before, PHYSICS_STEP);
      for (const [stimulus, value] of Object.entries(values))
        sim.sense(sensor.componentId, stimulus, value);
    }
    for (const [robot, rotation] of rotations) this.lastRotation.set(robot, rotation);
  }

  /** After every accepted solver step: integrates motor current, and steps the physics at a boundary. */
  afterStep(sim: TransientSimulation): void {
    const t = sim.time;
    for (const motor of this.motors) {
      const current = sim.branchCurrent(motor.emf);
      motor.charge += ((current + motor.lastCurrent) / 2) * (t - motor.lastTime);
      motor.lastTime = t;
      motor.lastCurrent = current;
    }
    if (t < this.nextBoundary - 1e-12) return;
    this.boundary(sim, t);
  }

  private boundary(sim: TransientSimulation, t: number): void {
    const span = Math.max(t - this.intervalStart, 1e-12);
    const torques = new Map<string, Record<RobotSide, number>>();
    for (const motor of this.motors) {
      const average = motor.charge / span;
      motor.charge = 0;
      const spin = this.world.wheelSpeed(motor.robot, motor.side);
      const { gearRatio, motorConstant: k, friction } = motor.model;
      // Motor torque k·i through the gearbox, less the rotor's friction b·ω seen through it.
      const torque = gearRatio * k * average - friction * gearRatio ** 2 * spin;
      const entry = torques.get(motor.robot) ?? { left: 0, right: 0 };
      entry[motor.side] = torque;
      torques.set(motor.robot, entry);
    }
    this.world.step(torques);
    this.steps += 1;
    this.intervalStart = t;
    this.nextBoundary = (this.steps + 1) * PHYSICS_STEP;
    for (const motor of this.motors) {
      const spin = this.world.wheelSpeed(motor.robot, motor.side);
      const { gearRatio, motorConstant: k } = motor.model;
      sim.rampVoltage(motor.emf, k * gearRatio * spin, this.nextBoundary - t);
    }
    sim.landOn(this.nextBoundary);
    const collisions = this.world.takeCollisions();
    this.collisions.push(...collisions);
    this.contacts.record(collisions);
    this.sense(sim);
    this.log.push({ time: this.steps * PHYSICS_STEP, poses: this.poses() });
  }

  private poses(): RobotPoses {
    return Object.fromEntries(this.robots.map(({ componentId: id }) => [id, this.sensed.get(id)!]));
  }

  /**
   * The poses at `time`: the physics state at the latest boundary at or
   * before it. Call with increasing times; older entries are dropped.
   */
  posesAt(time: number): RobotPoses {
    let i = 0;
    while (i + 1 < this.log.length && this.log[i + 1]!.time <= time + 1e-9) i += 1;
    if (i > 0) this.log.splice(0, i);
    return this.log[0]!.poses;
  }

  takeCollisions(): CollisionEvent[] {
    return this.collisions.splice(0);
  }

  setMass(robot: string, mass: number): void {
    if (this.robots.some((r) => r.componentId === robot)) this.world.setMass(robot, mass);
  }

  free(): void {
    this.world.free();
  }
}
