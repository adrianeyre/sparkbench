---
status: accepted
---

# Motion sensors are register models that read the robot's pose, and C structs are library objects

Issue #239 adds seven motion and position sensors: the MPU6050 and ADXL345 accelerometers, a QMC5883L-style compass, the VL53L0X laser distance sensor, the Sharp-style GP2Y0A21 IR distance sensor, the RCWL-0516 radar and the SW-420 vibration module. Four of them sit on I2C. Their real libraries return results in C structs (`sensors_event_t`, `VL53L0X_RangingMeasurementData_t`). On a Robot chassis in an Arena Run, a learner expects them to feel the robot move.

- **The four I2C chips are register models on the bus**, as the light sensors are (ADR-0092). Each is an `i2cDevice` digital block with a `params.device` kind (`6050`, `345`, `5883`, `530`), built in `src/sim/motion-sensors.ts`. Each answers from a register map like the datasheet's:
  - the MPU6050 wakes asleep, scales by its ranges, and raises INT on motion
  - the ADXL345 does single and double taps on INT1/INT2 and talks SPI when CS is low
  - the compass gives a field from its heading Stimulus (Earth's field: 0.2 G flat, −0.44 G down) and DRDY
  - the VL53L0X measures for its timing budget and gives status 4 past 2 m; XSHUT holds it off and resets its address

  The libraries (`motion-libraries.ts`, `python/motion-modules.ts`) only send bytes, so the existing I2C Diagnoses (wrong address, swapped lines, no pull-ups, no common ground, duplicates) cover them with no new rules.
- **Stimuli are what a learner would do to the part**: roll and pitch in degrees, a turning speed about each axis, a tap, a heading from north, a distance. The module's frame is the one printed on it: X forward (its arrow), Y left, Z up. Roll is positive with the right side down, pitch with the X arrow up.
- **On a Robot chassis, the Arena sets those Stimuli** (ADR-0076). `mountedMotionSensors` (`src/model/motion-mount.ts`) lists the IMUs, compasses and VL53L0Xs of a Circuit with a chassis. They go in the Arena Run spec as `motionSensors`. At each physics boundary, `ArenaCoupling` reads them from the world (`src/sim/arena/motion-sensing.ts`):
  - the IMU's tilt from the chassis rotation, and its turning rates from the rotation since the last boundary
  - the compass heading from the pose's heading, with north as −z
  - the VL53L0X from a ray cast straight ahead from the middle of the plate's front edge

  It sets them quietly, with `sim.sense`, as the ultrasonic distance is set: the chip reads them when the board asks. The page's Stimuli no longer reach those sensors. Each module is taken to lie flat on the plate with its arrow forward.
- **C structs are library objects with properties.** `sensors_event_t` and `VL53L0X_RangingMeasurementData_t` are library classes with no methods. Their fields are `properties` (`a.acceleration.x`, `measure.RangeMilliMeter`) read through the host, and `&a` passes the object to `getEvent`. That keeps the real examples unchanged without adding structs to the C subset.
- **The GP2Y0A21 is a resistor divider with a measured curve.** A new `ResponseCurve` kind, `table`, interpolates straight between measured (Stimulus, value) points. The GP2Y0A21's output follows its datasheet curve: 0.4 V at 80 cm, 2.3 V at 10 cm, a 3.1 V peak at 7 cm, then falling again closer in. `analogRead` sees the fold-back as a real one does.
- **The RCWL-0516 is a small logic model, `radarMotion`.** OUT goes high on motion, holds for 2 s after it stops, and stays low while CDS is pulled low. The SW-420 is built from parts: a vibration switch whose resistance follows the shaking, a comparator against the sensitivity pot, and an open-drain output with its light.

Considered:
- **Reading the pose inside the libraries.** Rejected for the same reason as in ADR-0092: `Wire` would not see the chip, and wiring mistakes would not matter.
- **A struct type in the C subset.** This is more general, but it is a big change to the compiler. Library objects with properties cover every struct the real examples use.
- **Mounting options for the motion sensors** (a `mount` Setting, as line sensors have). Rejected: an IMU or compass reads the same anywhere on a rigid chassis. One fixed place at the front edge is where a learner would put a forward-facing distance sensor.

## Consequences

- Simplifications: the VL53L0X's measurement timing budget is kept in its final-range timeout register (0x71) as milliseconds, and back-to-back mode ignores the inter-measurement period. The real chip's tuning blob and SPAD calibration are not modelled. Its library's `begin()` skips them.
- The MPU6050's motion interrupt fires on a Stimulus change. In an Arena Run the Stimuli change quietly, so it does not fire there.
- Other drivers built on Adafruit's unified sensor API use `sensors_event_t` too. They should share this one library class, adding any fields they need to its properties.
