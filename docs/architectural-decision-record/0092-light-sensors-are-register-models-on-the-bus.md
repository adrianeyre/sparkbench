---
status: accepted
---

# Light and colour sensors are register models on the bus, and libraries talk to them in bytes

The BH1750, TCS34725, TCS3200 and APDS-9960 (#237) are the first sensors that learners drive through a real library API with many settings: modes, integration times, gains, thresholds, a gesture FIFO. We had two choices. The library could read the Stimulus directly, as DHT does. Or the sensor could be a device with registers, and the library could reach it over the I2C bus (`src/sim/bus.ts`, ADR-0063). We chose the bus.

- **Each I2C sensor is a register-level digital block** (`src/sim/light-sensors.ts`). It answers `write(bytes)` and `read(count)` the way the datasheet says:
  - the BH1750's opcodes, its measurement time and the address chosen by its ADDR pin
  - the TCS34725's command bit, auto-increment, ATIME and gain, and its interrupt thresholds on INT
  - the APDS-9960's ENABLE, PDATA and colour registers, and the gesture FIFO with GFLVL and GSTATUS

  Light becomes counts from the linear channels of the colour Stimulus (ADR-0088), times the gain and the integration time, clipped where the chip would saturate.
- **The libraries send bytes.** The C libraries (`light-sensor-libraries.ts`) and the MicroPython modules (`python/light-sensor-modules.ts`) mirror the real ones:
  - C: claws/BH1750, Adafruit_TCS34725 and Adafruit_APDS9960
  - Python: PinkInk bh1750, Adafruit tcs34725 and liske uAPDS9960

  They use only `Wire`/`I2C` transactions and wait as long as the chip takes, through the host's `{ wait }` result or `rt.sleep`. So every wiring mistake that already loses I2C messages works for these sensors with no special code: wrong address, swapped SDA and SCL, no pull-ups, no power, a duplicate address. A program that pokes the registers with `Wire` sees the same chip.
- **A common ground is checked.** The I2C device check gains a rule, `i2cNoCommonGround`. It fires when the sensor's GND is on a different net from the board's. The address shown in `i2cWrongAddress` comes from the sensor's own report, so a BH1750 with ADDR high is reported at 0x5C.
- **The TCS3200 is not on a bus.** It drives a square wave on OUT, scheduled with wakes. The frequency is set by the light through the filter chosen on S2/S3 and is scaled by S0/S1. At 100% scale, full light is 75 kHz with a 10 Hz dark floor. Programs measure it with `pulseIn` or count edges with `attachInterrupt` or `Pin.irq` (ADR-0087).
- **Gestures are four momentary boolean Stimuli** (`swipeUp`, `swipeDown`, `swipeLeft`, `swipeRight`). Each one shows as a hold button in the Settings panel. A press pushes the photodiode datasets of that swipe into the FIFO, and the library decodes them as the real library does. Proximity follows the existing `distance` Stimulus in cm.
- **Out-parameters in the C subset.** `getRawData(&r, &g, &b, &c)` is how the real API is written. The C subset has no pointers, so a library method signature can list `out` types. The compiler emits the call and then one host call `Class.method#i` for each out value, and stores each result in the named variable. `&` is accepted only there, and only on a plain variable that is a number. The same lane adds `Class::NAME` constants and `Class x = Class(args);` declarations, which the real examples use.

Considered:
- **Reading the Stimulus inside the library.** This is simpler, but no wiring mistake would matter and `Wire` would not see the chip.
- **A real I2C bit-level bus.** This is more faithful, but much slower and no more instructive than message-level transactions.
- **One "gesture" enum Stimulus.** The UI has no enum Stimulus. The hold buttons already exist and read as "wave your hand".

## Consequences

- A new I2C sensor follows the same pattern: a model in `MODELS` that registers on the `BusHub`, a library over `WireAccess`, and an entry in `I2C_LOGICS` (`bus-diagnose.ts`) so its wiring is diagnosed.
- The 5 V breakout modules are rated at 7 V. The APDS-9960 module has no regulator, so it is rated at 4.2 V and 5 V on VCC is a Fault.
- The Pi-style board has no I2C yet (#227), so the Python modules are on the Pico-style board only.
