---
status: accepted
---

# Steppers and motor drivers are digital blocks over real coils

Issue #243 adds ten motors and drivers: the 28BYJ-48 with its ULN2003 board, the NEMA 17, the A4988 and DRV8825 step-stick drivers, the TB6612FNG, the PCA9685 servo board, the N20 gear motor with a Hall encoder, a continuous-rotation servo and the X27 gauge stepper. A learner must see a stepper step when the sequence is right, **jitter** when it is wrong and **skip** when it is driven too fast, and a driver must behave like the chip: STEP/DIR, microstepping, a current limit, and a Fault when its logic side is unpowered.

We keep the electrical side in the solver and put each motor's and chip's behaviour in a digital block's logic (ADR-0014), in `src/sim/motors.ts`:

- **The coils are real resistors and inductors**; a stepper's rotor is a digital block (`stepper`) whose comparator inputs read each coil's current direction. The energised coils give a field direction in 45° electrical steps. The rotor follows a field that moves on by one step, the short way round, if the move comes no faster than it can follow (its pull-in rate from rest, then up to its maximum rate at its acceleration). A field opposite the rotor makes it **jitter**; a field that moves on too soon is **skipped**; below 15 % of rated current it can't step. The first field it sees is its zero. It reports `angle`, `steps`, `skipped` and `jitters`, which the scene turns into the shaft's angle and a small shake (none under reduced motion).
- **A4988 and DRV8825 translators don't chop.** Each STEP edge moves the translator's place in the electrical cycle one microstep (MS/M pins, as the chips decode them); each coil is driven one way, the other, or off where its share of the current passes through zero. So the motor sees half steps, and finer microstepping only takes more STEP pulses for each. The **current limit** is a Setting that becomes a series resistance on each output, so less current means less torque and earlier skipping. Simulating the PWM chopper at tens of kilohertz would cost the solver far more than it teaches.
- **Logic power is a rating.** `ratings.supplies` names each supply pair with its range: reversed is damage, above its maximum a warning, above 1.2 × its maximum damage. A driver with motor voltage but no logic voltage raises the `noLogicSupply` warning Fault (the DRV8825 makes its own logic supply from VMOT, as the real chip does).
- **The TB6612FNG** is two `motorBridge` channels (IN1, IN2, PWM, STBY) with MOSFET-like low output resistance and body diodes, so it fits the Robot chassis (ADR-0072) in place of the L293D.
- **The PCA9685** is a bus device (ADR-0063) whose registers a Program writes over I2C; its 16 outputs follow the prescaler. It counts as an I2C device for the bus Diagnoses.
- **The N20's encoder** reads the motor's back-EMF and places each Hall edge where the turning shaft reaches it, so Programs count real pulses with interrupts (ADR-0087). Every edge is a solver event, so the model has 3 pulses a motor turn rather than the 7 of some real ones.
- **A continuous servo** measures each pulse and sets its speed: 1.5 ms stops it, 1 ms and 2 ms are full speed each way.

The C libraries (`Stepper`, `AccelStepper`, `Adafruit_PWMServoDriver`) and the MicroPython `pca9685` and `servo` modules and gpiozero's `Servo` and `RotaryEncoder` drive these blocks through the board's Pins and bus, so a Program written for a real board runs unchanged. A call that blocks on the real board (`Stepper.step`, `runToPosition`) returns a wait to the interpreter and takes one step each time it is called back.

Considered: a mechanical rotor model with torque, inertia and detent torque (accurate, but needs a stiff ODE per motor, and the learner-facing behaviours come out the same); chopping the step drivers' current (see above); a stepper as a black box that counts STEP pulses (it couldn't jitter when a coil is wired wrong, which is the most common mistake).

## Consequences

- Wrong coil wiring shows in the motor (it jitters) and as the `stepperCoilSplit` Diagnosis.
- The pointer follows half steps even in 1/16 microstepping; the driver reports the microstep mode it read.
- A fast encoder costs one solver event per edge; Templates keep its speed modest.

## Amendment: N20 motors on the Robot chassis

The issue asks for the N20 and the TB6612FNG to fit the Robot chassis (ADR-0072). The TB6612FNG only needs wiring; the N20 needs the chassis to change. The chassis gets a `motors` Setting: `tt` (the TT gear motors it always had, the default) or `n20` (N20 gear motors with Hall encoders). A saved Circuit without the Setting keeps its TT motors, and its wiring is unchanged.

- **One definition, constants by Setting.** Each wheel's motor primitives take their values from the Setting (`lookup` Params), as the `dc-motor` and `n20-encoder-motor` models give them. `ROBOT_MOTORS` holds both kinds with their gear ratio (48:1 and 100:1) and encoder pulses a turn (none and 3), and everything else reads it: the Bench wheel speed and readout, the 3D model and the Arena.
- **The encoders are always there.** Each wheel has the N20 Component's `hallEncoder` block and pull-ups, on six more optional terminals at the end of the strip (`encVcc`, `encGnd`, `leftEncA/B`, `rightEncA/B`). With TT motors the block has no magnet disc (`pulsesPerRev` 0): it never wakes, both channels stay low and the Hall sensors draw nothing. A definition can't add or drop primitives or Pins by Setting, and a second chassis definition would double its datasheet, translations, Templates and Missions.
- **The Arena** reads each robot's `motors` from its Run spec: the coupling uses that motor's k, gear ratio and friction for the wheel torque and back-EMF, and the wheel's inertia includes that rotor's J·N². An N20's encoder reads the back-EMF source the physics sets, so it counts the wheel the physics turns.
- **Ratings**: an N20 at full speed draws about twice its stall current for a moment when it is reversed, so the chassis rates an N20 at 1.5 A (a TT motor stays at 0.5 A).
- The 3D model draws N20s with green encoder boards in place of the TT motors.

Considered: a separate `robot-chassis-n20` Component (rejected for the duplication above), and encoder terminals only with N20 motors (needs Pins that come and go with a Setting, which no definition has).

Consequences: the chassis's strip has 21 terminals. Both encoders report under the chassis's id, so its live `count` and `rpm` are the right encoder's (the head servo, later in the definition, keeps `angle`). A Template counting both encoders keeps the wheels slow, since every edge is a solver event.
