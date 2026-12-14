---
status: accepted
---

# The C subset gains a fixed set of Built-in libraries

Amends [ADR-0008](0008-microcontroller-c-subset-interpreter.md). Real Arduino code for servos, sensors, screens and Wi-Fi goes through libraries (`#include <Servo.h>`, `Servo s; s.attach(9); s.write(90);`), and code that doesn't look like that defeats the learning goal. So the C subset accepts `#include` for a fixed list of Built-in libraries, and lets a Program declare objects of the classes those libraries provide and call their methods. The libraries are written inside the interpreter, not in C. Users still cannot write their own `class` or `struct`, and an `#include` of anything not on the list is an error that names it.

The first libraries are `Servo`, `Wire`, a DHT library, an SSD1306 screen library, `WiFi` and `HTTPClient`. The same work adds the missing everyday functions `tone`, `noTone` and `pulseIn`, and serial input (`Serial.read`, `Serial.available`).

## Considered options

- **Plain built-in functions such as `servoWrite(pin, angle)`.** Rejected: the code no longer matches what learners will type on a real board.
- **User-written classes.** Rejected for now: a much bigger language change, and no Mission needs it.

## How it is built (#170)

- `#include <Name.h>` is a token of its own. The compiler checks the name against the list of Built-in libraries (`src/sim/mcu/libraries.ts`) and reports `unknownLibrary` with the name and line; using a library's class without its `#include` is `libraryNotIncluded`.
- A library object is a name the compiler numbers in declaration order; it takes no memory in the interpreter. Each method call and each of `tone`, `noTone` and `pulseIn` compiles to one `HOSTCALL` instruction that names the call, the object and the argument count. The board's host (`src/sim/microcontroller.ts`) carries it out, so a library is TypeScript that drives Pins like the rest of the board.
- A host call may ask to wait (`pulseIn` does while it waits for its pulse). The slice ends and the call runs again when the board is woken, by the Pin's edge or by the timeout, so waiting never blocks the solver worker.
- `Servo` sends real 50 Hz pulses. Its default pulse widths are 1000 µs for 0° and 2000 µs for 180°, which is what the servo Component expects, not the real library's 544 µs and 2400 µs; `attach(pin, min, max)` uses the widths given. The documentation says so.
- The first library is `Servo`. The others named above come with the issues that add the Components and buses they need.

## Later libraries (#171, #172, #173, #174, #179)

- `Wire`, `Adafruit_SSD1306` (with `Adafruit_GFX`), `DHT`, `WiFi` and `HTTPClient` follow the same pattern. A library may also give ready-made objects (`Wire`, `WiFi`), constants (`SSD1306_WHITE`, `DHT22`, `WL_CONNECTED`) and other headers it brings in (`Adafruit_SSD1306.h` brings in `Wire.h`).
- Objects can be constructed with arguments (`DHT dht(2, DHT22);`, `Adafruit_SSD1306 display(128, 64, &Wire, -1);`), and `&Wire` passes a library object. Global objects are constructed before `setup()` runs.
- A board's profile lists the board-only headers it has; others are a compile error naming the boards that have them.
- Serial input (`Serial.read`, `available`, `readStringUntil` …), `Serial.write`, more serial ports (`Serial2`) and `String` come with them; see [ADR-0068](0068-strings-in-the-c-subset.md).


