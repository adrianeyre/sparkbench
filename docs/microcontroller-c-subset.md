# Microcontroller C subset

The microcontroller Board runs Arduino-style C. Sparkbench does not use a real compiler. It runs your code with its own interpreter ([ADR-0008](architectural-decision-record/0008-microcontroller-c-subset-interpreter.md)). That interpreter understands a part (a "subset") of C. This page lists exactly what that part is.

Numbers behave as they do on an Arduino Uno. For example, an `int` is 16 bits, so it wraps round after 32767.

## Your program: `setup` and `loop`

Every program needs two functions:

```c
void setup() {
  // runs once, when the Run starts
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  // runs again and again, for ever
  digitalWrite(LED_BUILTIN, HIGH);
  delay(1000);
  digitalWrite(LED_BUILTIN, LOW);
  delay(1000);
}
```

When the Run starts, global variables get their starting values first. Then `setup()` runs once. Then `loop()` runs over and over until the Run stops. If either function is missing, you get an error before the Run starts.

## The Board's pins

| Pins       | What they do                                                                   |
| ---------- | ------------------------------------------------------------------------------ |
| D0 to D13  | Digital pins `0` to `13`. Use them for `digitalWrite` and `digitalRead`.       |
| A0 to A5   | Analog inputs for `analogRead`. They also work as digital pins `14` to `19`.   |
| 3, 5, 6, 9, 10, 11 | PWM pins. `analogWrite` on these gives a value between 0 and 255.      |
| 13         | The on-board LED, also called `LED_BUILTIN`.                                   |

`analogRead` takes `A0` to `A5`, or just `0` to `5`. Using a pin number the Board doesn't have stops the program with an error.

### Other boards

The table above is the Nano-style and Uno-style boards. Every board in the family runs the same C subset, but each names its own pins. Write a pin by the name printed on the board (such as `D5`, `GP15` or `PB0`) or by its number. Some boards run at 3.3 V: an output pin is 3.3 V when `HIGH`, and an input must never see more than 3.3 V (use a level shifter).

| Board                    | Logic | Pins in a program                                   | `analogRead` gives | `LED_BUILTIN`            |
| ------------------------ | ----- | --------------------------------------------------- | ------------------ | ------------------------ |
| Nano-style, Uno-style    | 5 V   | `0`–`13`, `A0`–`A5`                                 | 0 to 1023          | 13                       |
| Mega-style               | 5 V   | `0`–`53`, `A0`–`A15` (54–69)                        | 0 to 1023          | 13                       |
| ESP32 DevKit-style       | 3.3 V | GPIO numbers: `D4` is `4`. 34–39 are inputs only.   | 0 to 4095          | 2                        |
| NodeMCU-style            | 3.3 V | `D0`–`D8` (the board turns them into GPIO numbers), `A0` | 0 to 1023     | `D4`, lit by `LOW`       |
| Pico-style               | 3.3 V | `0`–`28` for GP0–GP28; `A0`–`A2` are 26–28          | 0 to 4095          | 25 (not on a header)     |
| Blue Pill-style          | 3.3 V | `PA0`…`PA15`, `PB0`…`PB15`, `PC13`…`PC15`           | 0 to 4095          | `PC13`, lit by `LOW`     |
| Nano-style (also `A6`, `A7`) | 5 V | as the Uno, plus `A6` and `A7`: analog inputs only (20, 21) | 0 to 1023 | 13                       |
| Pro Mini-style           | 5 V or 3.3 V (Setting) | `0`–`13`, `A0`–`A7`                     | 0 to 1023          | 13                       |
| Pro Micro-style          | 5 V   | `0`–`10`, `14`–`16`, `A0`–`A3` (18–21)              | 0 to 1023          | 17 (RX LED), lit by `LOW` |
| Due-style                | 3.3 V | `0`–`53`, `A0`–`A11` (54–65), `DAC0`, `DAC1` (66, 67) | 0 to 1023        | 13                       |
| XIAO-style               | 3.3 V | `0`–`10` for D0–D10; `A0`–`A10` are the same Pins   | 0 to 1023          | 13, lit by `LOW`         |
| Black Pill-style         | 3.3 V | `PA0`…`PA15`, `PB0`…`PB15`, `PC13`…`PC15`; `USER_BTN` is `PA0` | 0 to 4095 | `PC13`, lit by `LOW` |
| Digispark-style          | 5 V   | `0`–`5` for P0–P5; `analogRead` channels 1 (P2), 2 (P4), 3 (P3), 0 (P5) | 0 to 1023 | 1           |
| ESP-01-style             | 3.3 V | `0`–`3` (GPIO 0, TX 1, GPIO 2, RX 3)                | no ADC Pin         | 1 (TX), lit by `LOW`     |
| D1 mini-style            | 3.3 V | `D0`–`D8` as on the NodeMCU-style board, `A0`       | 0 to 1023          | `D4`, lit by `LOW`       |
| ESP32-C3-style           | 3.3 V | GPIO `0`–`10`, `20`, `21`; ADC on 0–4               | 0 to 4095          | 8, lit by `LOW`          |
| Pico 2-style             | 3.3 V | as the Pico-style board; GPIO takes 5 V but GP26–28 | 0 to 4095          | 25 (not on a header)     |
| micro:bit-style          | 3.3 V | `0`–`20` for P0–P20; ADC on 0–4 and 10              | 0 to 1023          | none (the 5 × 5 LEDs are Python's `display`) |
| ESP32-CAM-style          | 3.3 V | GPIO `0`–`16` on the header; flash LED on 4         | 0 to 4095          | 33, lit by `LOW`         |

`analogWrite` takes 0 to 255 on every board. Each board's Library datasheet lists which pins have PWM.

**DAC pins (#279).** On the Due-style board's `DAC0` and `DAC1`, and the XIAO-style board's `A0`, `analogWrite` sets a true, steady voltage instead of a PWM pulse: 0 to 255 gives 1/6 to 5/6 of 3.3 V (about 0.55 V to 2.75 V) on the Due-style board, and 0 V to 3.3 V on the XIAO-style board.

**Boards with no USB (#279).** The Pro Mini-style board has no USB socket: its `Serial` is the TXO and RXI Pins, and reaches the Serial monitor only through a USB-serial adapter wired across (the adapter's TXD to RXI, its RXD to TXO, GND to GND). The Digispark-style board has no serial port at all; use `DigiKeyboard`. On the Pro Micro-style board `Serial` is the USB itself and the TXO/RXI Pins are `Serial1`.

The ESP-01-style module runs only with its **CH_PD** Pin wired to 3.3 V (and **RST** left alone or HIGH): until then the chip is off and its Pins float. Holding the ESP-01-style module's or D1 mini-style board's **RST** Pin LOW stops its Program; letting go starts it again from the top. The Pi Zero-style board takes Python only.

The ESP32 DevKit-style board has two serial ports, `Serial` (TX0/RX0) and `Serial2` (TX2/RX2), and its I2C (`Wire`) pins are SDA 21 and SCL 22. The NodeMCU-style board has `Serial` (TX/RX) and I2C on SDA `D2` and SCL `D1`. 5 V on a 3.3 V board's pin damages it (an over-voltage Fault).

### Microcontroller chips

The ATmega328P and ATtiny85 chips carry their own Program too, edited the same way as a board's. A chip runs only when you have wired what a board would give it: VCC and GND (and the ATmega328P's AVCC) on a supply, RESET pulled up to VCC (held LOW it stops the Program; let go, the Program starts again), and a clock. Its **Clock** Setting is **Internal 8 MHz** or **External crystal**; on a crystal it needs one across XTAL1 and XTAL2 with a load capacitor from each to GND, a 3-pin ceramic resonator, or an oscillator module on XTAL1. The **Diagnosis** panel says which is missing.

| Chip       | Pins in a program                                         | PWM              | `analogRead`                 | I2C                       |
| ---------- | --------------------------------------------------------- | ---------------- | ---------------------------- | ------------------------- |
| ATmega328P | `0`–`13`, `A0`–`A5`, as on the Uno (D13 is chip Pin 19)   | 3, 5, 6, 9, 10, 11 | `A0`–`A5`                  | `Wire` on Pins 27 and 28  |
| ATtiny85   | `0`–`4` (PB0–PB4: chip Pins 5, 6, 7, 2, 3)                | 0, 1, 4          | `A1` (2), `A2` (4), `A3` (3) | `TinyWireM` on 0 and 2    |

The ATtiny85 has no `Serial`, `SPI` or `Wire`: its USI hardware does I2C with `TinyWireM` instead, and an `#include <Wire.h>` (or a library that needs it) is an error that says the chip has no hardware for it. Neither chip has an on-board LED.

## Types

| Type                                          | Size    | Values                                    |
| --------------------------------------------- | ------- | ----------------------------------------- |
| `bool`, `boolean`                             | 1 byte  | `true` (1) or `false` (0)                 |
| `char`, `signed char`, `int8_t`               | 1 byte  | −128 to 127 (prints as a letter)          |
| `byte`, `unsigned char`, `uint8_t`            | 1 byte  | 0 to 255                                  |
| `int`, `short`, `int16_t`                     | 2 bytes | −32,768 to 32,767                         |
| `unsigned int`, `unsigned`, `word`, `uint16_t`, `size_t` | 2 bytes | 0 to 65,535                    |
| `long`, `int32_t`                             | 4 bytes | −2,147,483,648 to 2,147,483,647           |
| `unsigned long`, `uint32_t`                   | 4 bytes | 0 to 4,294,967,295                        |
| `float`, `double`                             | 4 bytes | about 7 significant digits                |
| `String`, `const char *`                      | –       | text, up to 8,192 characters (see Strings) |
| `void`                                        | –       | only for functions that return nothing    |

`double` is the same as `float`, as on the Uno.

Whole numbers wrap round when they go past their limit. `int x = 32767; x++;` makes `x` equal −32,768. A `byte` set to 300 becomes 44.

### Mixing types

When a calculation mixes types, both sides are changed to a common type first. This follows the Uno's rules:

- `bool`, `char` and `byte` become `int`.
- `int` with `unsigned int` gives `unsigned int`.
- Anything with `long` gives `long` (also `unsigned int` with `long`).
- `long` with `unsigned long` gives `unsigned long`.
- Anything with `float` gives `float`.

So `300 * 300` is worked out as an `int` and wraps to 24,464, even if you store it in a `long`. Write `300L * 300` to get 90,000.

Storing a value in a variable changes it to the variable's type. A `float` stored in an `int` loses its fraction: 3.99 becomes 3, and −3.99 becomes −3.

### Numbers you can write

| Example                  | Meaning                                                                 |
| ------------------------ | ----------------------------------------------------------------------- |
| `42`, `-7`               | Decimal. An `int` if it fits, otherwise a `long`.                       |
| `0x1F`                   | Hexadecimal (31).                                                       |
| `0b101`, `B101`          | Binary (5). `B` numbers have up to 8 digits.                            |
| `017`                    | Octal (15): a leading `0` means octal, as in C.                         |
| `100L`, `100U`, `100UL`  | `long`, `unsigned int`, `unsigned long`.                                |
| `1.5`, `2e3`, `1.0f`     | `float`.                                                                |
| `'A'`                    | A `char` (65). Prints as `A`.                                           |
| `"Hello"`                | Text. Only allowed inside `Serial.print` and `Serial.println`.          |
| `true`, `false`          | `bool`.                                                                 |

Text and characters can use `\n` (new line), `\t` (tab), `\"`, `\'`, `\\` and `\0`.

Comments are `// to the end of the line` or `/* between these */`.

## Variables and constants

- **Global variables** are declared outside any function. Every function can use them after the line that declares them. They start at 0 unless you give a value.
- **Local variables** are declared inside a function or a `{ }` block. They only exist inside that block. They start at 0 each time they are declared (on a real Uno they would start with a random value, so always give them a value).
- You can declare several at once: `int a = 1, b, c = 3;`
- **`const`** makes a variable read-only: `const int LED = 13;`
- **`#define NAME value`** makes a constant: `#define LED 13`. Every later `NAME` is replaced by the value.
- **`static`** on a local variable keeps its value between calls of the function. Its starting value must be a constant.
- **`volatile`**, `inline`, `register` and `extern` are accepted and ignored.

### Arrays

Arrays have one or two dimensions:

```c
int scores[5];                 // five ints, all 0
int primes[] = {2, 3, 5, 7};   // size worked out from the list: 4
long big[3] = {100000};        // the rest are 0
int grid[2][3] = {{1, 2, 3}, {4, 5, 6}};   // 2 rows of 3
char keys[2][2] = {{'1', '2'}, {'3', '4'}}; // a keypad's key map
```

The first element is `scores[0]`, and `grid[1][2]` is row 1, column 2 (here 6). In a two-dimensional array the number of rows can be left out (`int grid[][3] = {...}`), but not the number of columns. Using an index outside the array stops the program with an error. The size must be a constant number, up to 16,384 elements in all.

`char` arrays hold characters, one per element: `char code[4] = {'1', '2', '3', '4'};`. Give them a list of characters, not a string in quotes (`char s[] = "hi";` is not supported: use `String`).

You can pass a one-dimensional array to a function: `int sum(int values[], int count)`. The function works on the original array, not a copy. Two-dimensional arrays can be passed to a Built-in library (as the `Keypad` library's key map) but not to your own functions.

### `sizeof`

`sizeof(type)` and `sizeof(variable)` give a size in bytes: `sizeof(int)` is 2 and `sizeof(long)` is 4. For an array it is the whole array: `int a[5];` gives 10. So `sizeof(a) / sizeof(a[0])` is the number of elements. Inside a function, an array parameter's `sizeof` is 2, as on the Uno, so pass the count separately.

## Strings

A `String` holds text. `const char *` is the same thing, so `const char *ssid = "Bench";` works.

```c
String name = "Ada";
String greeting = "Hello, " + name + "!";   // + joins text and numbers
greeting += " You are " + String(36) + ".";
if (name == "Ada") Serial.println(greeting);
```

`String(x)` turns a number into text: `String(3.14159, 2)` is `"3.14"` and `String(255, HEX)` is `"FF"`.

| Method                         | What it gives                                                   |
| ------------------------------ | --------------------------------------------------------------- |
| `s.length()`                   | the number of characters                                        |
| `s.charAt(i)`, `s[i]`          | the character at `i` (0 past the end)                           |
| `s.indexOf(t)`, `s.indexOf(t, from)` | where `t` first appears, or −1                            |
| `s.lastIndexOf(t)`             | where `t` last appears, or −1                                   |
| `s.substring(from)`, `s.substring(from, to)` | the characters from `from` up to (not including) `to` |
| `s.toInt()`, `s.toFloat()`     | the number at the start of the text (0 if there is none)        |
| `s.equals(t)`, `s.equalsIgnoreCase(t)` | whether the texts match                                 |
| `s.startsWith(t)`, `s.endsWith(t)` | whether it starts or ends with `t`                          |
| `s.trim()`                     | removes spaces and line endings from both ends (changes `s`)    |
| `s.toUpperCase()`, `s.toLowerCase()` | changes `s` to capitals or small letters                  |
| `s.replace(a, b)`              | changes every `a` in `s` to `b`                                 |

`char` arrays and the C string functions (`strcpy`, `strlen` …) are not in the subset: use `String`.

## Operators

| Kind           | Operators                                                      |
| -------------- | -------------------------------------------------------------- |
| Arithmetic     | `+` `-` `*` `/` `%`                                            |
| Sign           | `-x` `+x`                                                      |
| Compare        | `==` `!=` `<` `>` `<=` `>=` (give 1 or 0)                      |
| Logic          | `&&` `\|\|` `!` (give 1 or 0)                                  |
| Bits           | `&` `\|` `^` `~` `<<` `>>`                                     |
| Assign         | `=` `+=` `-=` `*=` `/=` `%=` `&=` `\|=` `^=` `<<=` `>>=`       |
| Add or take 1  | `x++` `++x` `x--` `--x`                                        |
| Choose         | `condition ? a : b`                                            |
| Change type    | `(int)x`, `(float)x`, `int(x)`, `float(x)`, `long(x)`, `byte(x)` |
| Sequence       | `a, b` (for example in a `for` loop)                           |

Notes:

- Dividing whole numbers drops the fraction, rounding towards zero: `7 / 2` is 3 and `-7 / 2` is −3.
- `%` gives the remainder, with the sign of the left side: `-7 % 3` is −1. It only works on whole numbers.
- Dividing a whole number by zero, or `%` by zero, stops the program with an error. Dividing a `float` by zero gives `inf`.
- `&&` and `||` stop early: in `a && b`, `b` is not worked out if `a` is false.
- Shifts work at the width of the left side after it is changed to `int` or bigger: `1 << 15` is −32,768, and `1 << 16` is 0. Use `1L << 16` for 65,536.

## Statements

- `if (…) … else …`
- `while (…) …`
- `do … while (…);` (always runs at least once)
- `for (start; test; step) …` (you can declare the counter: `for (int i = 0; i < 10; i++)`)
- `switch (…) { case 1: … break; default: … }`. Without `break`, the program carries on into the next case. Case values must be constant whole numbers.
- `break` leaves the nearest loop or `switch`. `continue` jumps to the next turn of the nearest loop.
- `return;` and `return value;`
- Blocks `{ … }`, and expressions such as `x = 5;` or `blink();`

## Functions

```c
int twice(int n) {
  return n * 2;
}
```

- Functions can take parameters and return a value, or be `void`.
- Values are copied into the parameters, so changing a parameter does not change the caller's variable. Arrays are the exception (see above).
- A function can call itself (recursion). Calls can be nested up to 64 deep. Deeper than that stops the program with a "stack overflow" error.
- You can call a function before the line that defines it.
- A function with a value that ends without `return` gives 0.
- Each function name can only be used once (no overloading).

## Programs of several files

A Program can have more than one file (ADR-0083, #255). Its first file, `main.cpp`, is always there; add `.cpp` files and `.h` headers with **New file** above the editor, and **Rename** or **Delete** them there. All the `.cpp` files are compiled together as one program:

```c
// main.cpp
#include "blink.h"

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  blinkOnce(250);
}
```

```c
// blink.h
#pragma once
#define LED 13
void blinkOnce(int ms);
```

```c
// blink.cpp
#include "blink.h"

void blinkOnce(int ms) {
  digitalWrite(LED, HIGH);
  delay(ms);
  digitalWrite(LED, LOW);
  delay(ms);
}
```

- `#include "name.h"` brings in the Program's own file of that name at that line, as the preprocessor does: its `#define`s, constants, globals and function declarations. `#include "Servo.h"` of a Built-in library the Program has no file for still means the library.
- Each file is read once, the first time it is included (as if it had `#pragma once`, which is allowed). `main.cpp` is compiled first, then the other `.cpp` files in their order, so a `#define` from a header is there for every file after the one that included it.
- One definition rule: a function or global variable is defined in one file only. A function declared in a header (`void blinkOnce(int ms);`) and defined in a `.cpp` file is one function; two files that both define it is an error.
- `setup()` and `loop()` can be in any `.cpp` file.
- Errors name the file and its line, for example "blink.cpp, line 6: Expected ; but found }". Choosing one in the Problems list opens that file at the line, and the Flow chart and the running line follow whichever file is running.
- A Program with only `main.cpp` is saved exactly as before, so its share link is no longer than it was.

## Built-in functions

| Function                                  | What it does                                                                 |
| ----------------------------------------- | ---------------------------------------------------------------------------- |
| `pinMode(pin, mode)`                      | Sets a pin to `INPUT`, `OUTPUT` or `INPUT_PULLUP`.                           |
| `digitalWrite(pin, value)`                | Sets an output pin `HIGH` or `LOW`.                                          |
| `digitalRead(pin)`                        | Gives `HIGH` (1) or `LOW` (0).                                               |
| `analogWrite(pin, value)`                 | PWM output from 0 (always off) to 255 (always on).                           |
| `analogRead(pin)`                         | Reads `A0` to `A5`: 0 (0 V) to 1023 (5 V).                                   |
| `delay(ms)`                               | Waits this many milliseconds.                                                |
| `delayMicroseconds(us)`                   | Waits this many microseconds (up to 65,535).                                 |
| `millis()`                                | Milliseconds since the Run started (`unsigned long`).                        |
| `micros()`                                | Microseconds since the Run started (`unsigned long`).                        |
| `map(x, fromLow, fromHigh, toLow, toHigh)` | Rescales `x` from one range to another, using whole numbers (`long`).        |
| `constrain(x, low, high)`                 | Keeps `x` between `low` and `high`.                                          |
| `min(a, b)`, `max(a, b)`                  | The smaller or larger value.                                                 |
| `abs(x)`                                  | The value without its sign.                                                  |
| `sq(x)`                                   | `x` times `x` (in `x`'s type, so it can wrap).                               |
| `sqrt(x)`, `pow(x, y)`, `sin(x)`, `cos(x)` | Maths on `float`s. Angles are in radians.                                   |
| `tan`, `asin`, `acos`, `atan`, `atan2(y, x)`, `exp`, `log`, `log10`, `fabs`, `floor`, `ceil` | The rest of math.h, on `float`s. `atan2(y, x)` gives the angle of the point (x, y), from −π to π: the tilt from an accelerometer, the heading from a compass. |
| `round(x)`                                | The nearest whole number, halves away from zero, as a `long` (Arduino's `round`). |
| `random(max)`, `random(min, max)`         | A whole number from `min` (or 0) up to, but not including, `max`.            |
| `randomSeed(n)`                           | Starts a different sequence of random numbers. `randomSeed(0)` does nothing. |
| `Serial.begin(baud)`                      | Starts Serial. Printing works without it too.                                |
| `Serial.print(x)`, `Serial.println(x)`    | Sends text to the Serial Monitor (see below).                                |
| `Serial.write(b)`                         | Sends one byte (a number from 0 to 255, or a `char` such as `'1'`).          |
| `Serial.available()`                      | How many received bytes are waiting to be read (up to 64).                   |
| `Serial.read()`                           | The next received byte, or -1 if there is none.                              |
| `Serial.peek()`                           | The next received byte without taking it, or -1.                             |
| `Serial.flush()`                          | Waits until every byte sent has gone out (10 bits each at the baud rate). An RS-485 Program drops DE only after this (#270). |
| `tone(pin, frequency)`                    | A square wave at `frequency` Hz (half high, half low) until `noTone(pin)`.   |
| `tone(pin, frequency, ms)`                | The same, stopping by itself after `ms` milliseconds.                        |
| `noTone(pin)`                             | Stops the tone and leaves the pin `LOW`.                                     |
| `pulseIn(pin, HIGH)` or `pulseIn(pin, LOW)` | Waits for a pulse of that level and gives its length in microseconds (`unsigned long`). Gives 0 if none comes within 1 second, or within `pulseIn(pin, HIGH, timeout)` microseconds. |
| `shiftOut(dataPin, clockPin, MSBFIRST, value)` | Sends the 8 bits of `value` one at a time: it sets `dataPin` to each bit, then pulses `clockPin` HIGH and LOW. `MSBFIRST` sends bit 7 first, `LSBFIRST` bit 0 first. Set both pins to `OUTPUT` first. |
| `shiftIn(dataPin, clockPin, MSBFIRST)` | Reads 8 bits: for each one it sets `clockPin` HIGH, reads `dataPin`, then sets `clockPin` LOW. Gives a `byte`. |

`random` gives the same numbers every Run unless you call `randomSeed` with a different value. That makes Runs repeatable.

`pulseIn` times the pin's real edges, so it reads an ultrasonic distance sensor as on a real board. If the pin is already at the level you asked for, it waits for that pulse to end and times the next one. While it waits, the rest of the Circuit carries on.

`shiftOut` and `shiftIn` drive a shift register such as the 74HC595 (more outputs) or the 74HC165 (more inputs) with real edges, 4 microseconds apart, as fast as an Uno does it. The chip sees each edge, so chaining chips works as on a real board. For a 74HC595, take the latch pin LOW, call `shiftOut`, then take the latch HIGH: the outputs change together.

A 74HC165 already shows its first bit on QH after its load, and `shiftIn` raises the clock before it reads, which shifts that bit away. Leave the clock HIGH before you pulse the load LOW, as on a real board, and `shiftIn` reads all 8 bits.

## Pin interrupts

An interrupt runs a function of yours the moment a pin changes, wherever `loop()` has got to. Use it to count fast pulses (a flow sensor, a wheel encoder) or to catch a button press while `loop()` is busy.

```cpp
const int BUTTON = 2;
volatile unsigned long presses = 0;

void onPress() {
  presses++;
}

void setup() {
  Serial.begin(9600);
  pinMode(BUTTON, INPUT_PULLUP);
  attachInterrupt(digitalPinToInterrupt(BUTTON), onPress, FALLING);
}

void loop() {
  Serial.println(presses);
  delay(1000);
}
```

| Function                                   | What it does                                                                                       |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------- |
| `attachInterrupt(interrupt, function, mode)` | Runs `function` (a `void` function with no parameters) at each `RISING`, `FALLING` or `CHANGE` (both) edge of the interrupt's pin. Attaching again replaces the function. |
| `detachInterrupt(interrupt)`               | Stops it.                                                                                          |
| `digitalPinToInterrupt(pin)`               | The interrupt number of a pin. Always use it: the numbers differ between boards.                    |
| `noInterrupts()`, `interrupts()`           | Holds interrupts back, then lets them run again. An edge in between runs its function at `interrupts()`. |

Which pins can interrupt is the real chip's choice:

| Board                    | Pins                                  | `digitalPinToInterrupt` |
| ------------------------ | ------------------------------------- | ----------------------- |
| Nano-style, Uno-style    | 2 and 3                               | 0 and 1                 |
| Mega-style               | 2, 3, 21, 20, 19, 18                  | 0 to 5, in that order   |
| ESP32 DevKit-style       | every GPIO                            | the GPIO number         |
| NodeMCU-style            | every pin but `D0` (GPIO 16) and `A0` | the GPIO number         |
| Pico-style, Blue Pill-style | every pin                          | the pin number          |

`digitalPinToInterrupt` with any other pin stops the program with an error that names the pin (a real board would quietly give `NOT_AN_INTERRUPT`, and nothing would happen). So does an interrupt number the board doesn't have, or a mode other than the three.

How the function runs:

- At the edge's own time in simulated time, the time the rest of the Circuit made the edge, between two statements of your program. Your program stops where it is, the function runs to its end, and then your program carries on.
- During a `delay`, the function runs at the edge and the delay still ends when it was due. When `loop()` is busy (no `delay`), the program runs ahead of the rest of the Circuit in batches; an edge in a batch runs the function after the statements the batch has already done, so it can start up to a batch (about 1 ms) after the edge.
- Only one runs at a time. An edge while one is running waits for it to finish, and then its function runs. Two edges of the same interrupt while it waits run it once, as on a real chip.
- The function may call your other functions, change global variables and use pins, `micros()` and `Serial`. A `delay` inside it holds up your program too; keep interrupt functions short.
- Mark the global variables it changes `volatile`, as on a real board. Here every variable is read from memory each time anyway, so `volatile` changes nothing, but a real compiler needs it.
- The function also runs when your own program changes the pin, as on a real chip.

## Built-in libraries

A Built-in library adds a class you can make objects of. Include it at the top of the program, declare an object, then call its methods with a dot:

```c
#include <Servo.h>

Servo arm;

void setup() {
  arm.attach(9);   // the servo's signal wire is on pin 9
  arm.write(90);   // turn to 90°
}

void loop() {}
```

The libraries are part of Sparkbench. You can't add your own, and an `#include` of anything else is an error that names it. `#include <Arduino.h>` is allowed and changes nothing.

### The libraries

| Include                       | Class or object       | For                                              | Boards            |
| ----------------------------- | --------------------- | ------------------------------------------------ | ----------------- |
| `<Servo.h>`                   | `Servo`               | hobby servos                                     | all               |
| `<Wire.h>`                    | `Wire`                | the I2C bus                                      | all but ATtiny85  |
| `<TinyWireM.h>`               | `TinyWireM`           | I2C on the ATtiny85's USI                        | ATtiny85 chip     |
| `<Adafruit_SSD1306.h>` (and `<Adafruit_GFX.h>`) | `Adafruit_SSD1306` | the 128×64 OLED screen                  | all               |
| `<DHT.h>`                     | `DHT`                 | DHT11 and DHT22 temperature and humidity sensors | all               |
| `"Adafruit_VEML6070.h"`       | `Adafruit_VEML6070`   | the VEML6070 UV sensor                           | all               |
| `<BH1750.h>`, `<Adafruit_TCS34725.h>`, `<Adafruit_APDS9960.h>` | `BH1750`, `Adafruit_TCS34725`, `Adafruit_APDS9960` | light, colour, proximity and gesture sensors | all |
| `<IRremote.hpp>` (or `<IRremote.h>`) | `IrReceiver`, `IrSender` | IR remotes and IR messages (NEC)       | all               |
| `<HX711.h>`                   | `HX711`               | the HX711 load-cell amplifier                    | all               |
| `<Adafruit_INA219.h>`         | `Adafruit_INA219`     | the INA219 current and voltage sensor            | all               |
| `<MAX30105.h>` (and `"heartRate.h"`) | `MAX30105`, `checkForBeat` | the MAX30102 pulse sensor           | all               |
| `<Adafruit_BMP280.h>`, `<Adafruit_BME280.h>`, `<Adafruit_SHT31.h>`, `<Adafruit_AHTX0.h>`, `<Adafruit_SGP30.h>` (and `<Adafruit_Sensor.h>`) | `Adafruit_BMP280`, `Adafruit_BME280`, `Adafruit_SHT31`, `Adafruit_AHTX0`, `Adafruit_SGP30`, `sensors_event_t` | pressure, temperature, humidity and air quality sensors | all |
| `<OneWire.h>`, `<DallasTemperature.h>` | `OneWire`, `DallasTemperature` | DS18B20 temperature probes on the 1-Wire bus | all |
| `"max6675.h"`                 | `MAX6675`             | the MAX6675 thermocouple amplifier               | all               |
| `<Stepper.h>`                 | `Stepper`             | stepper motors, one step at a time               | all               |
| `<AccelStepper.h>`            | `AccelStepper`        | stepper motors that speed up and slow down       | all               |
| `<Adafruit_PWMServoDriver.h>` (and `<Wire.h>`) | `Adafruit_PWMServoDriver` | the PCA9685 16-channel servo driver | all       |
| `<Adafruit_DRV2605.h>` (and `<Wire.h>`) | `Adafruit_DRV2605` | the DRV2605 haptic driver           | all       |
| `<Keypad.h>`                  | `Keypad`              | membrane keypads (any rows × columns)            | all               |
| `<Encoder.h>`                 | `Encoder`             | rotary encoders                                  | all               |
| `<Adafruit_MPR121.h>`         | `Adafruit_MPR121`     | the 12-pad touch keypad (MPR121-style)           | all               |
| `<Adafruit_MPU6050.h>`, `"MPU6050.h"` (and `"I2Cdev.h"`), `<Adafruit_ADXL345_U.h>`, `<QMC5883LCompass.h>`, `<Adafruit_VL53L0X.h>` | `Adafruit_MPU6050`, `MPU6050`, `Adafruit_ADXL345_Unified`, `QMC5883LCompass`, `Adafruit_VL53L0X` | motion and position sensors | all |
| `<PCF8574.h>`                 | `PCF8574`             | the PCF8574 8-bit I/O expander                   | all               |
| `<Adafruit_MCP23X17.h>`       | `Adafruit_MCP23X17`   | the MCP23017 16-bit I/O expander                 | all               |
| `<Adafruit_ADS1X15.h>`        | `Adafruit_ADS1115`    | the ADS1115 16-bit ADC                           | all               |
| `<Adafruit_MCP4725.h>`        | `Adafruit_MCP4725`    | the MCP4725 12-bit DAC                           | all               |
| `<Adafruit_TSL2561_U.h>`, `<Adafruit_VEML7700.h>`, `<Adafruit_AS7341.h>`, `<MPU9250.h>`, `<Adafruit_BNO055.h>`, `<RevEng_PAJ7620.h>`, `<TFLI2C.h>`, `<INA226.h>` | `Adafruit_TSL2561_Unified`, `Adafruit_VEML7700`, `Adafruit_AS7341`, `MPU9250`, `Adafruit_BNO055`, `RevEng_PAJ7620`, `TFLI2C`, `INA226` | light, orientation, gesture, lidar and power sensors (#282) | all |
| `<WiFi.h>`, `<HTTPClient.h>`  | `WiFi`, `HTTPClient`  | the pretend network                              | ESP32-style       |
| `<ESP8266WiFi.h>`, `<ESP8266HTTPClient.h>` | `WiFi`, `HTTPClient` | the pretend network               | NodeMCU-style     |
| `<WiFi.h>`, `<HTTPClient.h>`  | `WiFi`, `HTTPClient`, `ESP` | the pretend network                        | ESP32-style, ESP32-C3-style, ESP32-CAM-style |
| `<ESP8266WiFi.h>`, `<ESP8266HTTPClient.h>` | `WiFi`, `HTTPClient`, `ESP` | the pretend network        | NodeMCU-style, D1 mini-style, ESP-01-style |
| `<SPI.h>`                     | `SPI`                 | the SPI bus                                      | all               |
| `<Adafruit_MCP3008.h>`        | `Adafruit_MCP3008`    | the MCP3008 8-channel ADC (#277)                 | all               |
| `<Adafruit_SSD1306.h>` over SPI | `Adafruit_SSD1306`  | the 7-pin SPI OLED                               | all               |
| `<Adafruit_SH110X.h>`         | `Adafruit_SH1106G`    | the 1.3" SH1106 OLED                             | all               |
| `<Adafruit_PCD8544.h>`        | `Adafruit_PCD8544`    | the Nokia 5110 screen                            | all               |
| `<Adafruit_ST7735.h>`         | `Adafruit_ST7735`     | the 1.8" colour TFT                              | all               |
| `<Adafruit_ILI9341.h>`        | `Adafruit_ILI9341`    | the 2.4" colour TFT                              | all               |
| `<XPT2046_Touchscreen.h>`     | `XPT2046_Touchscreen` | the 2.4" TFT's touch panel                       | all               |
| `<GxEPD2_BW.h>`               | `GxEPD2_BW<…>`        | the 2.9" e-paper screen                          | all               |
| `<LiquidCrystal.h>`           | `LiquidCrystal`       | the 16×2 character LCD on six wires              | all               |
| `<LiquidCrystal_I2C.h>`       | `LiquidCrystal_I2C`   | character LCDs with an I2C backpack              | all               |
| `<AFMotor.h>`                 | `AF_DCMotor`, `AF_Stepper` | the motor shield's DC motors and steppers   | Uno- and Mega-style |
| `<LedControl.h>`              | `LedControl`          | MAX7219 8×8 matrices                             | all               |
| `<MD_Parola.h>`, `<MD_MAX72xx.h>` | `MD_Parola`       | scrolling text on MAX7219 chains                 | all               |
| `<TM1637Display.h>`           | `TM1637Display`       | the 4-digit TM1637 display                       | all               |
| `<Adafruit_LEDBackpack.h>`    | `Adafruit_AlphaNum4`  | the HT16K33 14-segment display                   | all               |
| `<Adafruit_NeoPixel.h>`       | `Adafruit_NeoPixel`   | addressable RGB LEDs                             | all               |
| `<FastLED.h>`                 | `FastLED`, `CRGB`     | addressable RGB LEDs (a small part of FastLED)   | all               |
| `<PCF8574.h>`                 | `PCF8574`             | the PCF8574 8-bit I/O expander                   | all               |
| `<Adafruit_MCP23X17.h>`       | `Adafruit_MCP23X17`   | the MCP23017 16-bit I/O expander                 | all               |
| `<Adafruit_ADS1X15.h>`        | `Adafruit_ADS1115`, `Adafruit_ADS1015` | the ADS1115 16-bit ADC          | all               |
| `<Adafruit_MCP4725.h>`        | `Adafruit_MCP4725`    | the MCP4725 12-bit DAC                           | all               |
| `<Adafruit_ST7789.h>`         | `Adafruit_ST7789`     | the 240×240 ST7789 colour TFT                    | all               |
| `<Adafruit_GC9A01A.h>`        | `Adafruit_GC9A01A`    | the round 240×240 GC9A01 TFT                     | all               |
| `<U8g2lib.h>`                 | `U8G2_ST7920_128X64_…` | the 128×64 ST7920 graphic LCD                   | all               |
| `<Keyboard.h>`, `<Mouse.h>`   | `Keyboard`, `Mouse`   | typing and pointing on the pretend computer (#279) | Pro Micro-style, Due-style |
| `<DigiKeyboard.h>`            | `DigiKeyboard`        | typing on the pretend computer (#279)            | Digispark-style   |
| `<RH_ASK.h>`                  | `RH_ASK`              | 433 MHz transmitters and receivers (RadioHead, #285) | all           |
| `<LoRa.h>`                    | `LoRa`                | the LoRa radio module (SX1278 / RFM95, #285)     | all               |

Including a Wi-Fi library on a board without Wi-Fi is an error that says which boards have it. `<Arduino.h>` is allowed and changes nothing.

### Keyboard and Mouse (native USB boards, #279)

```cpp
#include <Keyboard.h>

void setup() {
  Keyboard.begin();
  Keyboard.println("Hello");
  Keyboard.press(KEY_LEFT_SHIFT);
  Keyboard.write('a');      // types "A"
  Keyboard.releaseAll();
}
```

A board with native USB (the Pro Micro- and Due-style boards) plugs into the pretend computer as a keyboard and mouse. What it types appears in the **Computer** panel's text box. `KEY_RETURN` starts a new line, `KEY_BACKSPACE` deletes, `KEY_TAB` types a tab; with Ctrl, Alt or GUI held, a key is a shortcut and types nothing.

| Method                                   | What it does                                                       |
| ---------------------------------------- | ------------------------------------------------------------------ |
| `Keyboard.begin()`, `Keyboard.end()`     | Starts and stops the keyboard                                      |
| `Keyboard.print(s)`, `Keyboard.println(s)` | Types the text (`println` adds a new line)                       |
| `Keyboard.write(k)`                      | Presses and releases one key: a character or a `KEY_…` constant    |
| `Keyboard.press(k)`, `Keyboard.release(k)`, `Keyboard.releaseAll()` | Holds and lets go of keys, for Shift and shortcuts |
| `Mouse.begin()`, `Mouse.end()`           | Starts and stops the mouse                                         |
| `Mouse.move(x, y)`, `Mouse.move(x, y, wheel)` | Moves the pointer by `x`, `y` (and scrolls by `wheel`)        |
| `Mouse.click()`, `Mouse.click(MOUSE_RIGHT)` | Clicks a button (`MOUSE_LEFT` unless you say)                   |
| `Mouse.press(b)`, `Mouse.release(b)`, `Mouse.isPressed(b)` | Holds, lets go of and checks a button             |

Including `<Keyboard.h>` on a board without native USB is an error that names the boards that have it.

### DigiKeyboard (Digispark-style board, #279)

```cpp
#include <DigiKeyboard.h>

void loop() {
  DigiKeyboard.sendKeyStroke(0);
  DigiKeyboard.println("Hi");
  DigiKeyboard.sendKeyStroke(KEY_A, MOD_SHIFT_LEFT);  // types "A"
  DigiKeyboard.delay(1000);
}
```

| Method                                   | What it does                                                       |
| ---------------------------------------- | ------------------------------------------------------------------ |
| `DigiKeyboard.print(s)`, `println(s)`, `write(c)` | Types the text                                            |
| `DigiKeyboard.sendKeyStroke(key)`, `sendKeyStroke(key, mods)` | Presses one key by its USB code (`KEY_A`…`KEY_Z`, `KEY_1`…`KEY_0`, `KEY_ENTER`, `KEY_SPACE`, arrows, `KEY_F1`…) with modifiers (`MOD_SHIFT_LEFT`, `MOD_CONTROL_LEFT`, …). `0` sends nothing |
| `DigiKeyboard.sendKeyPress(key, mods)`   | As `sendKeyStroke`                                                 |
| `DigiKeyboard.delay(ms)`, `update()`     | Waits while keeping USB alive; use it in place of `delay`          |

### Servo

| Method                       | What it does                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------ |
| `s.attach(pin)`              | Starts sending pulses on `pin`: one every 20 ms (50 Hz).                       |
| `s.attach(pin, min, max)`    | The same, with `min` µs for 0° and `max` µs for 180°.                          |
| `s.write(angle)`             | Turns to `angle` (0 to 180). A value of 544 or more is taken as microseconds.  |
| `s.writeMicroseconds(us)`    | Sets the pulse length directly (kept between `min` and `max`).                 |
| `s.read()`                   | The angle last written.                                                        |
| `s.readMicroseconds()`       | The pulse length last written.                                                 |
| `s.attached()`               | `true` while the servo is attached.                                            |
| `s.detach()`                 | Stops the pulses. The servo stays where it is.                                 |

Unless you give `min` and `max`, 0° is a 1000 µs pulse and 180° is 2000 µs, which is what the servo Component expects. (The real library's defaults are 544 µs and 2400 µs.)

A continuous-rotation servo turns at a speed set by the angle instead: `write(90)` stops it, and 0 and 180 are full speed each way.

An ESC (the 30 A brushless speed controller) reads the same pulses: `writeMicroseconds(1000)` is stop and `writeMicroseconds(2000)` full speed. It plays three notes when its battery comes on, then arms only after it has seen stop (1000 µs to about 1100 µs) for a moment; until then it beeps and the motor stays still. If the pulses stop for a quarter of a second, it stops the motor.

You can declare objects at the top of the program or inside a function. You can't make arrays of them or pass them to your own functions.

Some objects take values when you declare them: `DHT dht(2, DHT22);`, or `Adafruit_SSD1306 display(128, 64, &Wire, -1);`. You can also write the class name again after `=`, as many library examples do: `Adafruit_VEML6070 uv = Adafruit_VEML6070();` is the same as `Adafruit_VEML6070 uv;`, and `Keypad keypad = Keypad(...);` is the same as `Keypad keypad(...);`.

### Wire (I2C)

| Method                                  | What it does                                                                 |
| --------------------------------------- | ---------------------------------------------------------------------------- |
| `Wire.begin()`                          | Starts the bus on the board's SDA and SCL pins.                              |
| `Wire.beginTransmission(address)`       | Starts a message to the device at a 7-bit address.                           |
| `Wire.write(b)`                         | Adds a byte to the message (up to 32).                                       |
| `Wire.endTransmission()`                | Sends it. Gives 0 if a device answered, 2 if none did, 4 if the bus didn't work. |
| `Wire.requestFrom(address, count)`      | Asks the device for `count` bytes; gives how many arrived.                   |
| `Wire.available()`, `Wire.read()`       | How many requested bytes are left, and the next one.                         |
| `Wire.setClock(hz)`                     | Accepted; the bus is simulated message by message, so it changes nothing.    |
| `Wire.setSDA(pin)`, `Wire.setSCL(pin)`  | On the Pico-style board, before `Wire.begin()`: moves the bus to other Pins, such as GP16 and GP17. |

SDA and SCL need pull-up resistors to the supply. The OLED screen module has its own. A device that doesn't answer is usually on another address: an I2C scanner program (there is a Template) tries every address and prints the ones that answer.

### TinyWireM (I2C on the ATtiny85)

`TinyWireM` works like `Wire`, with the older names: `TinyWireM.begin()`, `beginTransmission(address)`, `send(b)` (or `write(b)`), `endTransmission()` (0 if a device answered), `requestFrom(address, count)` (0 if it worked), `available()` and `receive()` (or `read()`). SDA is Pin 0 (chip Pin 5) and SCL is Pin 2 (chip Pin 7), with pull-ups as for any I2C bus.

### Adafruit_SSD1306 (the OLED screen)

```c
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.clearDisplay();
  display.setTextSize(2);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(0, 0);
  display.println("Hello");
  display.display();   // nothing shows until this
}
```

Drawing happens in the board's memory; `display()` sends it to the screen. The methods are `begin`, `display`, `clearDisplay`, `invertDisplay`, `setCursor`, `setTextSize`, `setTextColor`, `setTextWrap`, `print`, `println`, `drawPixel`, `drawLine`, `drawFastHLine`, `drawFastVLine`, `drawRect`, `fillRect`, `drawCircle`, `fillCircle`, `fillScreen`, `width` and `height`. Colours are `SSD1306_WHITE`, `SSD1306_BLACK` and `SSD1306_INVERSE` (or `WHITE`, `BLACK`, `INVERSE`). Text uses the library's 5×7 font on a 6×8 grid, times the text size.

### DHT

| Method                       | What it gives                                                             |
| ---------------------------- | ------------------------------------------------------------------------- |
| `DHT dht(pin, DHT22);`       | A sensor on `pin`: `DHT11`, `DHT22` (or `AM2302`).                        |
| `dht.begin()`                | Gets the sensor ready.                                                    |
| `dht.readTemperature()`      | °C (`readTemperature(true)` gives °F)                                     |
| `dht.readHumidity()`         | relative humidity in %                                                    |

A DHT11 reads whole numbers and can be read once a second; a DHT22 reads tenths, once every 2 seconds. Reading again sooner gives the last value. If the sensor doesn't answer (its DATA wire isn't on that pin, or it has no power), the read is `NAN`: check with `isnan(t)`.

### Adafruit_VEML6070 (the UV sensor)

```c
#include <Wire.h>
#include "Adafruit_VEML6070.h"

Adafruit_VEML6070 uv = Adafruit_VEML6070();

void setup() {
  Serial.begin(9600);
  uv.begin(VEML6070_1_T);
}

void loop() {
  Serial.println(uv.readUV());
  delay(1000);
}
```

| Method                          | What it does                                                                                     |
| ------------------------------- | ------------------------------------------------------------------------------------------------ |
| `uv.begin(time)`                | Starts the bus and the sensor with an integration time: `VEML6070_HALF_T`, `VEML6070_1_T`, `VEML6070_2_T` or `VEML6070_4_T`. |
| `uv.readUV()`                   | Waits for the next reading, then gives the 16-bit count (from I2C addresses 0x39 and 0x38).     |
| `uv.waitForNext()`              | Waits until a new reading is ready.                                                              |
| `uv.sleep(true)`                | Shuts the sensor down; `sleep(false)` wakes it.                                                  |
| `uv.setInterrupt(on, level)`    | Turns the ACK (alert) output on or off. Interrupts aren't simulated, so it only sets the bit.    |
| `uv.clearAck()`                 | Reads the alert register (0x0C) to clear it.                                                     |

A reading takes 62.5 ms at `HALF_T`, 125 ms at `1_T`, 250 ms at `2_T` and 500 ms at `4_T`. A longer time gives a bigger count for the same light: 187 counts for each UV index at `1_T`, twice that at `2_T`. The sensor board has no pull-up resistors, so add them on SDA and SCL (4.7 kΩ to the supply). If the sensor doesn't answer, `readUV()` gives 65535, and the Diagnostics panel says why: no pull-ups, SDA and SCL swapped, no ground shared with the board, or another address.

### Light and colour sensors

Three I2C sensor libraries follow the real ones closely enough that their example sketches run unchanged. Each object talks to its sensor through `Wire`, so a sensor on the wrong address, with SDA and SCL swapped, without pull-ups or without a common ground doesn't answer, and the **Diagnosis** panel says why.

```c
#include <Wire.h>
#include <BH1750.h>

BH1750 lightMeter;

void setup() {
  Serial.begin(9600);
  Wire.begin();
  lightMeter.begin(BH1750::CONTINUOUS_HIGH_RES_MODE);
}

void loop() {
  Serial.println(lightMeter.readLightLevel());   // lux
  delay(200);
}
```

| Class (include)                              | Methods                                                                                                                                                                                                                                                                                                                                   |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BH1750` (`<BH1750.h>`)                      | `BH1750 meter(0x23)`, `begin(mode, address)`, `configure(mode)`, `setMTreg(t)`, `measurementReady()`, `readLightLevel()`. The modes are `BH1750::CONTINUOUS_HIGH_RES_MODE` (and `_2`), `BH1750::CONTINUOUS_LOW_RES_MODE` and the `ONE_TIME_…` ones. `readLightLevel()` gives `-2` before `begin` worked and `-1` if the sensor didn't answer. |
| `Adafruit_TCS34725` (`<Adafruit_TCS34725.h>`) | `Adafruit_TCS34725 tcs = Adafruit_TCS34725(TCS34725_INTEGRATIONTIME_50MS, TCS34725_GAIN_4X);`, `begin()`, `setIntegrationTime`, `setGain`, `enable`, `disable`, `getRawData(&r, &g, &b, &c)`, `getRawDataOneShot`, `getRGB(&r, &g, &b)`, `calculateColorTemperature`, `calculateColorTemperature_dn40`, `calculateLux`, `setInterrupt`, `clearInterrupt`, `setIntLimits`, `write8`, `read8`, `read16`. |
| `Adafruit_APDS9960` (`<Adafruit_APDS9960.h>`) | `begin()`, `enableProximity`, `enableGesture`, `enableColor`, `readProximity()`, `gestureValid()`, `readGesture()` (`APDS9960_UP`, `APDS9960_DOWN`, `APDS9960_LEFT`, `APDS9960_RIGHT`, or 0), `colorDataReady()`, `getColorData(&r, &g, &b, &c)`, `calculateColorTemperature`, `calculateLux`, the `enable…Interrupt` and `disable…Interrupt` pairs, `setProximityInterruptThreshold`, `clearInterrupt`, `setADCIntegrationTime`, `getADCIntegrationTime`, `setADCGain`. |

`BH1750::CONTINUOUS_HIGH_RES_MODE` is a name with `::`, written as in the real library. `Adafruit_TCS34725 tcs = Adafruit_TCS34725(…)` declares the object, the same as `Adafruit_TCS34725 tcs(…)`.

**Out-parameters.** `getRawData(&r, &g, &b, &c)`, `getRGB` and `getColorData` fill in the variables you pass with `&`. This is the only use of `&` in the subset: each one must be a plain variable (not `const`, an array element or a `String`) declared as `uint16_t`, `int`, `long`, `float` or a similar number. `&` anywhere else is still the "pointers" error.

Each read takes simulated time, as on the chip: `getRawData` waits for one integration (50 ms at `TCS34725_INTEGRATIONTIME_50MS`), and `readLightLevel` in a one-time mode waits for the measurement (120 ms at high resolution). The sensors read the colour or light level set in the Settings panel during a Run. The APDS-9960's swipe buttons there make a gesture; its **Obstacle distance** sets the proximity.

The TCS3200 has no library: set its scale with S0 and S1, choose a filter with S2 and S3 (LOW/LOW red, HIGH/HIGH green, LOW/HIGH blue, HIGH/LOW clear) and measure the square wave on OUT with `pulseIn(pin, LOW)`. A shorter pulse means more of that colour. At 20% scale white light gives about 15–22 kHz.

### Weather and air sensors

Five libraries follow Adafruit's closely enough that their example sketches run unchanged. Each reads the chip's real registers or commands over `Wire` (or, for the BMP280 and BME280, `SPI`), so a wrong address, swapped wires, missing pull-ups or no common ground lose the reading, and the **Diagnosis** panel says why. The sensors read the **Temperature**, **Humidity**, **Pressure**, **eCO₂** and **TVOC** set in the Settings panel during a Run.

```c
#include <Wire.h>
#include <Adafruit_BME280.h>

Adafruit_BME280 bme;          // or bme(cs) for hardware SPI, bme(cs, mosi, miso, sck) for software SPI

void setup() {
  Serial.begin(9600);
  if (!bme.begin(0x76)) Serial.println("No BME280");
}

void loop() {
  Serial.print(bme.readTemperature());          // °C
  Serial.print(" ");
  Serial.print(bme.readHumidity());             // %
  Serial.print(" ");
  Serial.println(bme.readPressure() / 100);     // hPa
  delay(1000);
}
```

| Class (include)                                | Methods |
| ---------------------------------------------- | ------- |
| `Adafruit_BMP280` (`<Adafruit_BMP280.h>`)       | `Adafruit_BMP280 bmp`, `bmp(cs)` or `bmp(cs, mosi, miso, sck)`; `begin(address = 0x77, chipid = 0x58)`, `sensorID()`, `readTemperature()` (°C), `readPressure()` (Pa), `readAltitude(seaLevelhPa = 1013.25)` (m), `seaLevelForAltitude(altitude, hPa)`, `waterBoilingPoint(hPa)`, `setSampling(mode, tempSampling, pressSampling, filter, standby)`, `takeForcedMeasurement()`, `getStatus()`, `reset()`. The settings are `Adafruit_BMP280::MODE_SLEEP`, `MODE_FORCED`, `MODE_NORMAL`, `SAMPLING_NONE` … `SAMPLING_X16`, `FILTER_OFF` … `FILTER_X16` and `STANDBY_MS_1` … `STANDBY_MS_4000`; `BMP280_ADDRESS` is 0x77 and `BMP280_ADDRESS_ALT` 0x76. |
| `Adafruit_BME280` (`<Adafruit_BME280.h>`)       | As the BMP280, plus `readHumidity()` (%), `setSampling(mode, tempSampling, pressSampling, humSampling, filter, standby)`, `setTemperatureCompensation(°C)` and `getTemperatureCompensation()`. `begin(address = 0x77, &Wire)`; `BME280_ADDRESS` is 0x77, `BME280_ADDRESS_ALTERNATE` 0x76 and `SEALEVELPRESSURE_HPA` 1013.25. |
| `Adafruit_SHT31` (`<Adafruit_SHT31.h>`)         | `Adafruit_SHT31 sht31 = Adafruit_SHT31()`, `begin(address = 0x44)`, `readTemperature()`, `readHumidity()`, `readBoth(&t, &h)` (true when the CRCs matched), `heater(on)`, `isHeaterEnabled()`, `readStatus()`, `reset()`. |
| `Adafruit_AHTX0` (`<Adafruit_AHTX0.h>`)         | `begin()`, `getEvent(&humidity, &temp)` fills two `sensors_event_t`: read `temp.temperature` and `humidity.relative_humidity`; `getStatus()`. |
| `Adafruit_SGP30` (`<Adafruit_SGP30.h>`)         | `begin()`, `IAQinit()`, `IAQmeasure()` then the fields `eCO2` (ppm) and `TVOC` (ppb), `IAQmeasureRaw()` then `rawH2` and `rawEthanol`, `getIAQBaseline(&eco2, &tvoc)`, `setIAQBaseline(eco2, tvoc)` and `setHumidity(absolute)`. |

Each measurement takes simulated time as on the chip: the libraries wait for it, as the real ones do. A method whose out-parameters it fills, such as `readBoth` or `getIAQBaseline`, also gives back whether it worked, so `if (sht31.readBoth(&t, &h))` works. A reading the Program switched off (`SAMPLING_NONE`) is `NAN`. The SGP30 reads 400 ppm and 0 ppb for its first 15 s after `begin()`, as the real one does while its hot plate settles: call `IAQmeasure()` once a second.

The BMP280 and BME280 have one chip with two ways in: with CSB unwired (pulled high) it is on I2C, at 0x76 with SDO low or 0x77 with SDO high; the first time CSB goes low it is on SPI until the power goes off, with SCL as SCK, SDA as SDI (MOSI), SDO as MISO and CSB as chip select. Both run on 3.3 V only: 5 V on VCC damages them.

### IRremote (IR receiver and IR LED)

As IRremote 4.x, NEC only (#234). An IR receiver's OUT goes LOW during each burst of IR, so its Pin carries the message's pulse train; `IrReceiver` decodes it from the Pin's real edges, as the real library does from its interrupt.

```cpp
#include <IRremote.hpp>

void setup() {
  Serial.begin(9600);
  IrReceiver.begin(2, ENABLE_LED_FEEDBACK); // OUT on pin 2; the on-board LED flashes with the IR
}

void loop() {
  if (IrReceiver.decode()) {
    IrReceiver.printIRResultShort(&Serial);
    if (IrReceiver.decodedIRData.command == 0x45) { /* the remote's power key */ }
    IrReceiver.resume(); // ready for the next message
  }
}
```

| Call                                     | What it does                                                                                                   |
| ---------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `IrReceiver.begin(pin)`                  | Listens on `pin` (`begin(pin, ENABLE_LED_FEEDBACK)` flashes `LED_BUILTIN` while IR arrives)                    |
| `IrReceiver.decode()`                    | `true` once a message or repeat code has arrived, until `resume()`; others arriving meanwhile are lost          |
| `IrReceiver.resume()`                    | Ready for the next message                                                                                     |
| `IrReceiver.decodedIRData.command`       | The key's command (0–255)                                                                                      |
| `IrReceiver.decodedIRData.address`       | The sender's address (8 bits, or 16 for extended NEC)                                                          |
| `IrReceiver.decodedIRData.protocol`      | `NEC`, or `UNKNOWN` for a burst that went wrong                                                                |
| `IrReceiver.decodedIRData.flags`         | `IRDATA_FLAGS_IS_REPEAT` for a repeat code (a key still held), `IRDATA_FLAGS_PARITY_FAILED` for a bad command |
| `IrReceiver.decodedIRData.decodedRawData` | The 32 bits, lowest first (`0xBA45FF00` for address 0, command 0x45)                                         |
| `IrReceiver.printIRResultShort(&Serial)` | Prints `Protocol=NEC Address=0x0 Command=0x45 Raw-Data=0xBA45FF00 32 bits LSB first`                           |
| `IrReceiver.stop()`, `start()`           | Stops and starts listening                                                                                     |
| `IrSender.begin(pin)`                    | Sends on `pin` (pin 3 when left out), for an infrared LED and a resistor to GND                               |
| `IrSender.sendNEC(address, command, repeats)` | Sends one NEC message, then `repeats` repeat codes 108 ms apart; the Program waits until it's sent      |

The sender drives its Pin HIGH for each burst; the 38 kHz flicker inside a burst isn't simulated edge by edge (ADR-0091), so the oscilloscope shows the bursts as solid HIGH. An infrared LED lit by `IrSender` sends an IR message to every IR receiver on the Bench that is powered and not covered (ADR-0084); one lit steadily, or any other LED, doesn't. A remote's keys and their commands are in the IR remote's part description.

### HX711 (load cells)

```c
#include <HX711.h>

HX711 scale;

void setup() {
  Serial.begin(9600);
  scale.begin(3, 2);       // DT on pin 3, SCK on pin 2
  scale.set_scale(429.5);  // counts per gram, found by weighing something you know
  scale.tare();            // what is on it now reads 0
}

void loop() {
  Serial.println(scale.get_units(5), 0);   // grams, the average of 5 readings
}
```

| Method                          | What it does                                                                            |
| ------------------------------- | --------------------------------------------------------------------------------------- |
| `scale.begin(dt, sck)`          | The HX711's DT and SCK pins. `begin(dt, sck, 64)` reads channel A at gain 64; `32` reads channel B. |
| `scale.is_ready()`              | `true` when a new reading is waiting (DT is LOW).                                       |
| `scale.wait_ready(ms)`, `wait_ready_retry(n, ms)`, `wait_ready_timeout(timeout, ms)` | Wait for a reading. |
| `scale.read()`                  | The next raw reading: a signed 24-bit number.                                           |
| `scale.read_average(n)`         | The average of `n` raw readings (10 by default).                                        |
| `scale.get_value(n)`            | `read_average(n)` minus the offset.                                                     |
| `scale.get_units(n)`            | `get_value(n)` divided by the scale.                                                    |
| `scale.tare(n)`                 | Sets the offset to `read_average(n)` (10 by default).                                   |
| `scale.set_scale(f)`, `get_scale()`, `set_offset(n)`, `get_offset()` | The scale and the offset.                         |
| `scale.set_gain(g)`             | 128 or 64 (channel A) or 32 (channel B), from the next reading on.                      |
| `scale.power_down()`, `power_up()` | Holds SCK HIGH to stop it, then starts it again.                                     |

The HX711 makes 10 readings a second, so `get_units(5)` takes half a second, as on a real one; its first reading comes 0.4 s after power-up. Each reading is clocked out bit by bit on DT and SCK, from the solved Circuit: the difference between A+ and A− against the supply. A wrongly wired load cell reads a number that makes no sense. If no HX711 answers on those pins (DT and SCK swapped, or no common ground), a read waits 0.1 s and gives 0, and **Why isn't it working?** says why.

### Adafruit_INA219 (current and voltage)

```c
#include <Wire.h>
#include <Adafruit_INA219.h>

Adafruit_INA219 ina219;   // address 0x40; Adafruit_INA219 ina219(0x41); for another

void setup() {
  Serial.begin(9600);
  if (!ina219.begin()) Serial.println("No INA219");
}

void loop() {
  Serial.println(ina219.getCurrent_mA());
  delay(1000);
}
```

`begin()` gives `false` when nothing answers at the address. `getBusVoltage_V()` is the voltage at VIN− to ground, `getShuntVoltage_mV()` the drop across the 0.1 Ω shunt, `getCurrent_mA()` the current from VIN+ to VIN− and `getPower_mW()` the power. `setCalibration_32V_2A()` (the default), `setCalibration_32V_1A()` and `setCalibration_16V_400mA()` trade range for resolution, as on the real chip; `powerSave(true)` stops it measuring. All of them read the chip's registers over I2C.

### MAX30105 and heartRate (pulse sensor)

SparkFun's library for the MAX30105 also drives the MAX30102:

```c
#include <Wire.h>
#include "MAX30105.h"
#include "heartRate.h"

MAX30105 sensor;
long lastBeat = 0;

void setup() {
  Serial.begin(115200);
  if (!sensor.begin(Wire, I2C_SPEED_FAST)) Serial.println("No MAX30102");
  sensor.setup();
}

void loop() {
  long ir = sensor.getIR();
  if (checkForBeat(ir)) {
    long gap = millis() - lastBeat;
    lastBeat = millis();
    Serial.println(60 / (gap / 1000.0));   // beats per minute
  }
}
```

`begin()` gives `false` when no sensor answers at 0x57. `setup()` (or `setup(power, average, mode, rate, width, range)`) sets the LEDs and the sampling. `getIR()` and `getRed()` wait for the next sample and give it; `check()` reads new samples into a small store, and `available()`, `getFIFOIR()`, `getFIFORed()` and `nextSample()` take them out one by one. The setters (`setPulseAmplitudeRed`, `setSampleRate`, `setADCRange`, `setFIFOAverage` and the rest), `readTemperature()`, `readPartID()`, `shutDown()`, `wakeUp()` and `softReset()` work as in the library. `checkForBeat(ir)` from `heartRate.h` is SparkFun's beat finder: `true` once for each heartbeat.

Turn on the sensor's **Finger on the sensor** and set its **Heart rate**: the infrared reading rises and dips with each beat. With no finger, the reading stays small.

### Motion sensors: Adafruit_MPU6050, MPU6050, Adafruit_ADXL345_U, QMC5883LCompass, Adafruit_VL53L0X

The motion and position sensors (#239) each answer over I2C from a register map like the real chip's, so these libraries work as they do on a real board:

```c
#include <Wire.h>
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>

Adafruit_MPU6050 mpu;

void setup() {
  Serial.begin(115200);
  if (!mpu.begin()) Serial.println("No MPU6050");
}

void loop() {
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);
  Serial.println(a.acceleration.y);   // m/s², g.gyro.z in rad/s, temp.temperature in °C
  delay(200);
}
```

| Library | What it has |
| ------- | ----------- |
| `Adafruit_MPU6050` | `begin()` (or `begin(0x69)`) wakes the chip and gives `false` when nothing answers; `getEvent(&a, &g, &temp)` fills three `sensors_event_t`: `a.acceleration.x/y/z` (m/s²), `g.gyro.x/y/z` (rad/s), `temp.temperature` (°C). `setAccelerometerRange(MPU6050_RANGE_2_G … _16_G)`, `setGyroRange(MPU6050_RANGE_250_DEG … _2000_DEG)`, `setFilterBandwidth(MPU6050_BAND_…)`, their getters, `setMotionDetectionThreshold`, `setMotionDetectionDuration`, `setInterruptPinLatch`, `setInterruptPinPolarity`, `setMotionInterrupt` and `getMotionInterruptStatus()` |
| `MPU6050` (jrowberg's, with `I2Cdev.h`) | `MPU6050 mpu;` (or `MPU6050 mpu(0x69);`) after `Wire.begin()`: `initialize()`, `testConnection()`, `getMotion6(&ax, &ay, &az, &gx, &gy, &gz)` and `getAcceleration(&ax, &ay, &az)` / `getRotation(&gx, &gy, &gz)` (raw `int16_t` counts), `getTemperature()`, `setFullScaleAccelRange`, `setFullScaleGyroRange`, `setSleepEnabled` |
| `Adafruit_ADXL345_U` | `Adafruit_ADXL345_Unified accel(12345);` (I2C; `accel(clk, miso, mosi, cs, id)` for software SPI): `begin()` (or `begin(0x1D)`), `getEvent(&event)` with `event.acceleration.x/y/z` (m/s²), `getX()` / `getY()` / `getZ()` (raw), `setRange(ADXL345_RANGE_2_G … _16_G)`, `getRange()`, `setDataRate(ADXL345_DATARATE_…)`, `getDataRate()`, `getDeviceID()`, and `writeRegister(reg, value)` / `readRegister(reg)` for the tap settings (`ADXL345_REG_THRESH_TAP`, `_DUR`, `_TAP_AXES`, `_INT_ENABLE`, `_INT_MAP`, `_INT_SOURCE`) |
| `QMC5883LCompass` | `init()`, `read()`, then `getX()`, `getY()`, `getZ()`, `getAzimuth()` (−180 to 180, degrees clockwise from north), `getBearing(azimuth)` (0 to 15) and `getDirection(chars, azimuth)` (three characters such as `" SE"`); `setCalibration(…)` / `setCalibrationOffsets` / `setCalibrationScales`, `setSmoothing(steps, advanced)`, `setMode`, `setADDR`, `setReset` |
| `Adafruit_VL53L0X` | `begin()` (or `begin(address)`, which moves it there: give each of two sensors its own address while the other's XSHUT is LOW); `rangingTest(&measure, false)` fills a `VL53L0X_RangingMeasurementData_t`: `measure.RangeMilliMeter`, and `measure.RangeStatus`, 4 when nothing is within 2 m. `readRange()`, `readRangeStatus()`, `startRangeContinuous(ms)`, `isRangeComplete()`, `readRangeResult()`, `stopRangeContinuous()`, `setMeasurementTimingBudgetMicroSeconds(us)` (33000 by default; each reading takes that long), `getMeasurementTimingBudgetMicroSeconds()` and `configSensor(Adafruit_VL53L0X::VL53L0X_SENSE_…)` |

Set the sensors' Stimuli to read something: the IMUs' **Roll (side tilt)**, **Pitch (front tilt)** and **Turning speed** about each axis, the ADXL345's **Tap**, the compass's **Heading (from north)**, the VL53L0X's **Obstacle distance** (mm). Each module's frame is printed on it: X forward (its arrow), Y left, Z up; roll is positive with the right side down, pitch with the X arrow up. On a Robot chassis in an Arena Run, the IMUs, the compass and the VL53L0X read the robot's real tilt, turning, heading and a ray cast straight ahead instead (ADR-0076).

The GP2Y0A21 IR distance sensor needs no library: read its Vo with `analogRead`. Its voltage rises as things come closer, from about 0.4 V at 80 cm to 2.3 V at 10 cm, so turn it back into centimetres with a fit such as `27.0 / (volts - 0.03)`; closer than about 7 cm the voltage falls again. The RCWL-0516 radar's OUT and the SW-420 vibration sensor's DO are plain digital outputs for `digitalRead`.

### OneWire and DallasTemperature (DS18B20 probes)

```c
#include <OneWire.h>
#include <DallasTemperature.h>

OneWire oneWire(2);                  // the 1-Wire bus on D2, with a 4.7k pull-up
DallasTemperature sensors(&oneWire);
DeviceAddress probe;                 // 8 bytes: one probe's ROM code

void setup() {
  Serial.begin(9600);
  sensors.begin();
  Serial.println(sensors.getDeviceCount());
  sensors.getAddress(probe, 0);
}

void loop() {
  sensors.requestTemperatures();     // every probe converts at once (750 ms)
  Serial.println(sensors.getTempC(probe));
  Serial.println(sensors.getTempCByIndex(1));
}
```

`DallasTemperature` works as in the library: `begin()` searches the bus, `getDeviceCount()` and `getDS18Count()` count what it found, `getAddress(addr, i)`, `isConnected(addr)`, `validAddress(addr)` and `validFamily(addr)` deal with ROM codes, and `requestTemperatures()`, `requestTemperaturesByAddress(addr)` and `requestTemperaturesByIndex(i)` start a conversion and wait for it (or don't, after `setWaitForConversion(false)`; then `isConversionComplete()` says when). `getTempC(addr)`, `getTempF(addr)`, `getTempCByIndex(i)` and `getTempFByIndex(i)` read the scratchpad and check its CRC; a probe that doesn't answer gives `DEVICE_DISCONNECTED_C` (−127) or `DEVICE_DISCONNECTED_F`. `setResolution(9…12)` (all probes) or `setResolution(addr, bits)` writes and copies the configuration; `getResolution()`, `millisToWaitForConversion(bits)`, `isParasitePowerMode()`, `toFahrenheit()` and `toCelsius()` work too. A `DeviceAddress` is an 8-byte array.

`OneWire` is the bus itself, for programs that talk to the probe directly: `reset()` (1 when a probe answers), `write(b)`, `write_bytes(buf, n)`, `read()`, `read_bytes(buf, n)`, `write_bit(b)`, `read_bit()`, `select(addr)`, `skip()`, `depower()`, `reset_search()`, `target_search(family)`, `search(addr)` and `crc8(buf, n)`, also as `OneWire::crc8(buf, n)`.

Every message goes bit by bit over the simulated 1-Wire bus (ADR-0112): the reset and presence pulse, the ROM commands (Search, Match and Skip ROM), Convert T and Read Scratchpad, and the logic analyser shows each one. Each probe has its own ROM code, so several share one pin. A conversion takes 94 ms at 9 bits and 750 ms at 12; read before one and you get 85 °C, the value a DS18B20 powers up with. With no 4.7 kΩ pull-up from DQ to the supply nothing answers, as on a real bus, and **Why isn't it working?** says so. The probe needs its VDD wired: parasite power isn't modelled.

### max6675 (thermocouples)

```c
#include "max6675.h"

MAX6675 thermocouple(6, 5, 4);   // SCK, CS, SO

void setup() {
  Serial.begin(9600);
  delay(500);
}

void loop() {
  Serial.println(thermocouple.readCelsius());
  delay(250);
}
```

`readCelsius()` and `readFahrenheit()` (also spelt `readFarenheit()`, as in older versions of the library) pull CS low, clock 16 bits out of SO over SPI and give the temperature in quarter degrees, from 0 to 1023.75 °C. They give `NAN` when the thermocouple is open (turn on the module's **Thermocouple unplugged**) or when no MAX6675 answers on those pins. The MAX6675 makes a new reading 0.22 s after each read, so read it no faster than that.

### Stepper

```c
#include <Stepper.h>

Stepper motor(2048, 8, 10, 9, 11);  // steps a turn, then IN1, IN3, IN2, IN4

void setup() {
  motor.setSpeed(12);  // rpm
}

void loop() {
  motor.step(2048);    // one turn; a negative count turns back
}
```

| Method                              | What it does                                                                 |
| ----------------------------------- | ---------------------------------------------------------------------------- |
| `Stepper s(steps, p1, p2)`          | A two-wire stepper (through an inverting driver).                            |
| `Stepper s(steps, p1, p2, p3, p4)`  | A four-wire stepper: the pins switch in the order 1010, 0110, 0101, 1001.    |
| `s.setSpeed(rpm)`                   | How fast `step` turns the motor.                                             |
| `s.step(n)`                         | Takes `n` steps (backwards if negative) and only returns when they are done. |

The 28BYJ-48 on a ULN2003 board takes its pins in the order IN1, IN3, IN2, IN4, as in the real library's examples. A stepper can only follow so fast: above about 15 rpm the 28BYJ-48 misses steps.

### AFMotor (the motor shield)

```c
#include <AFMotor.h>

AF_DCMotor motor(1);          // M1 on the motor shield
AF_Stepper stepper(200, 2);   // a 200-step motor on M3 and M4

void setup() {
  motor.setSpeed(200);        // 0 to 255
  motor.run(FORWARD);
  stepper.setSpeed(30);       // rpm
}

void loop() {
  stepper.step(100, FORWARD, DOUBLE);
}
```

| Method                                   | What it does                                                                      |
| ---------------------------------------- | --------------------------------------------------------------------------------- |
| `AF_DCMotor m(n)`                        | A DC motor on terminal M`n` (1 to 4). An optional second number (the PWM rate) is accepted and ignored. |
| `m.setSpeed(s)`                          | Speed 0–255: PWM on the motor's enable pin (M1 11, M2 3, M3 6, M4 5).             |
| `m.run(FORWARD)`, `BACKWARD`, `RELEASE`  | Sets the direction, or lets the motor coast. `BRAKE` does nothing, as in the real library. |
| `AF_Stepper s(steps, n)`                 | A stepper with `steps` a turn on port 1 (M1 and M2) or port 2 (M3 and M4).         |
| `s.setSpeed(rpm)`                        | How fast `step` turns it.                                                          |
| `s.step(count, FORWARD or BACKWARD, style)` | Takes `count` steps and only returns when they are done. `SINGLE`, `DOUBLE` or `INTERLEAVE` (half steps); `MICROSTEP` is taken as `SINGLE`. |
| `s.onestep(dir, style)`                  | One step now.                                                                      |
| `s.release()`                            | Turns both coils off.                                                              |

The library does on the pins what the real one does: the eight motor-direction bits go out to the shield's 74HC595 latch (data on 8, clock on 4, latch on 12, output enable on 7, low), and the L293D chips on the shield turn them into motor current. So a motor only turns when the shield is stacked on the board and its **EXT_PWR** terminal has a supply. The two servo headers on the shield are pins 10 and 9: use `<Servo.h>` for them.

### LiquidCrystal on the LCD keypad shield

The LCD keypad shield's LCD is on pins 8 (RS), 9 (E) and 4 to 7, so `LiquidCrystal lcd(8, 9, 4, 5, 6, 7);`. Its five buttons are one analogue input: `analogRead(A0)` gives about 0 for RIGHT, 145 UP, 329 DOWN, 505 LEFT, 741 SELECT and 1023 for none.

### AccelStepper

```c
#include <AccelStepper.h>

AccelStepper stepper(AccelStepper::DRIVER, 3, 4);  // STEP, DIR on an A4988 or DRV8825

void setup() {
  stepper.setMaxSpeed(400);      // steps a second
  stepper.setAcceleration(800);  // steps a second, each second
  stepper.moveTo(400);
}

void loop() {
  stepper.run();  // takes at most one step each call
}
```

The interfaces are `AccelStepper::DRIVER` (STEP and DIR pins), `FULL2WIRE`, `FULL3WIRE`, `FULL4WIRE`, `HALF3WIRE` and `HALF4WIRE` (coil pins, as for `Stepper`). The methods are `moveTo`, `move`, `run`, `runSpeed`, `runToPosition`, `runToNewPosition`, `setMaxSpeed`, `maxSpeed`, `setAcceleration`, `setSpeed`, `speed`, `distanceToGo`, `targetPosition`, `currentPosition`, `setCurrentPosition`, `stop`, `isRunning`, `setEnablePin`, `enableOutputs`, `disableOutputs`, `setPinsInverted` and `setMinPulseWidth`. `runToPosition` and `runToNewPosition` only return when the motor gets there. Speeds and the acceleration curve follow the real library's.

### Motion and position sensors

Four I2C libraries follow the real ones closely enough that their example sketches run unchanged (#239). Each object talks to its sensor through `Wire`, so a sensor on the wrong address, with SDA and SCL swapped, without pull-ups or without a common ground doesn't answer, and the **Diagnosis** panel says why. The sensors read the tilt, turn rate, heading and distance set in the Settings panel during a Run; on a Robot chassis in the Arena they read the robot's real pose and what is in front of it instead.

```c
#include <Adafruit_MPU6050.h>
#include <Adafruit_Sensor.h>
#include <Wire.h>

Adafruit_MPU6050 mpu;

void setup() {
  Serial.begin(115200);
  mpu.begin();
}

void loop() {
  sensors_event_t a, g, temp;
  mpu.getEvent(&a, &g, &temp);
  Serial.println(atan2(a.acceleration.y, a.acceleration.z) * 180 / PI);   // roll, in degrees
  delay(100);
}
```

| Class (include)                                   | Methods                                                                                                                                                                                                                                                         |
| ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Adafruit_MPU6050` (`<Adafruit_MPU6050.h>`)       | `begin(address = 0x68)` (it wakes the chip and checks it is an MPU6050), `getEvent(&a, &g, &temp)` fills three `sensors_event_t`s: `a.acceleration.x`… in m/s², `g.gyro.x`… in rad/s, `temp.temperature` in °C. `setAccelerometerRange(MPU6050_RANGE_2_G` … `_16_G)`, `setGyroRange(MPU6050_RANGE_250_DEG` … `_2000_DEG)`, `setFilterBandwidth(MPU6050_BAND_…)` and their getters, `setInterruptPinLatch`, `setInterruptPinPolarity`, `setMotionInterrupt`, `getMotionInterruptStatus`, `enableSleep`. |
| `MPU6050` (`"MPU6050.h"`, jrowberg's I2Cdevlib)   | `MPU6050 mpu;` (or `MPU6050 mpu(0x69)`), `initialize()`, `testConnection()`, `getMotion6(&ax, &ay, &az, &gx, &gy, &gz)` (raw counts: 16384 a g at ±2 g, 131 a °/s at ±250 °/s), `getAcceleration(&x, &y, &z)`, `getRotation(&x, &y, &z)`, `getAccelerationX()`… `getRotationZ()`, `getTemperature()` (raw), `setFullScaleAccelRange(MPU6050_ACCEL_FS_2` … `_16)`, `setFullScaleGyroRange(MPU6050_GYRO_FS_250` … `_2000)`, `setDLPFMode`, `setRate`, `setSleepEnabled`, `getDeviceID()`, `reset()`. |
| `Adafruit_ADXL345_Unified` (`<Adafruit_ADXL345_U.h>`) | `Adafruit_ADXL345_Unified accel(12345)` on I2C, or `(clock, miso, mosi, cs, 12345)` by SPI on those Pins. `begin(address = 0x53)`, `getEvent(&event)` (`event.acceleration.x`… in m/s², at 4 mg a step), `setRange(ADXL345_RANGE_2_G` … `_16_G)` (full resolution), `getRange`, `setDataRate`, `getX()`, `getY()`, `getZ()` (raw), `getDeviceID()`, `writeRegister(reg, value)`, `readRegister(reg)`, `read16(reg)`. Taps are set up with registers, as on the chip: `ADXL345_REG_THRESH_TAP`, `_DUR`, `_TAP_AXES`, `_INT_ENABLE`, then bit 6 of `readRegister(ADXL345_REG_INT_SOURCE)` is a single tap (reading it clears it). |
| `QMC5883LCompass` (`<QMC5883LCompass.h>`)         | `init()`, `read()`, `getX()`, `getY()`, `getZ()`, `getAzimuth()` (0–359°, as the library's older versions give it), `getBearing(azimuth)` (0–15, the 16 points of the compass), `setADDR`, `setMode`, `setReset`, `setSmoothing(steps, advanced)`, `setCalibration`, `setCalibrationOffsets`, `setCalibrationScales`, `clearCalibration`, `setMagneticDeclination(degrees, minutes)`. |
| `Adafruit_VL53L0X` (`<Adafruit_VL53L0X.h>`)       | `Adafruit_VL53L0X lox = Adafruit_VL53L0X();`, `begin(address = 0x29)`, `rangingTest(&measure, false)` fills a `VL53L0X_RangingMeasurementData_t`: `measure.RangeMilliMeter`, and `measure.RangeStatus` (4 is out of range). `readRange()`, `readRangeStatus()`, `startRange()`, `isRangeComplete()`, `waitRangeComplete()`, `readRangeResult()`, `startRangeContinuous(ms)`, `stopRangeContinuous()`, `timeoutOccurred()`, `setAddress(a)` (with XSHUT, to put several on one bus), `setMeasurementTimingBudgetMicroSeconds`. |

**Structs.** `sensors_event_t` and `VL53L0X_RangingMeasurementData_t` are the only structs in the subset: declare one (`sensors_event_t a;`), pass it with `&` to the method that fills it, then read its fields with dots. They can't be assigned, copied or passed to your own functions.

Each read takes simulated time, as on the chip: `Adafruit_MPU6050`'s `begin` waits for the chip to reset, and a VL53L0X range takes its timing budget (33 ms). The QMC5883L's `getAzimuth` is the heading set in the Settings panel, read from the field the chip measures; the Settings panel's **Roll** and **Pitch** tilt the accelerometers, and the MPU6050's **Turn rate about X/Y/Z** turn its gyroscope.

The GP2Y0A21 infrared distance sensor has no library: read its **Vo** with `analogRead`. Its voltage follows the real curve, about (27.86 ÷ cm) ^ 0.87 volts from 10 cm to 80 cm, and falls again closer than about 7 cm. The RCWL-0516 radar's **OUT** and the SW-420's **DO** are read with `digitalRead`: OUT is HIGH for about 2 seconds after movement; DO is LOW at rest and jumps HIGH, again and again, while the SW-420 is shaken harder than its **Sensitivity**.

### Light, orientation, gesture, lidar and power sensors (#282)

Eight I2C libraries follow the real ones closely enough that their example sketches run unchanged (#282). As with the motion sensors, each object talks to its chip through `Wire`, so a chip on the wrong address, with SDA and SCL swapped, without pull-ups or without a common ground doesn't answer, and the **Diagnosis** panel says why. On a Robot chassis in the Arena the MPU9250 and BNO055 read the robot's real pose, the ADXL335 the pull of gravity on it, and the TF-Luna and JSN-SR04T what is in front of it.

```c
#include <Wire.h>
#include <TFLI2C.h>

TFLI2C tflI2C;
int16_t tfDist;
int16_t tfAddr = TFL_DEF_ADR;

void setup() { Serial.begin(115200); Wire.begin(); }

void loop() {
  if (tflI2C.getData(tfDist, tfAddr)) Serial.println(tfDist);   // cm
  delay(50);
}
```

| Class                                              | What it has                                                                                                                                                                                                                             |
| -------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Adafruit_TSL2561_Unified` (`<Adafruit_TSL2561_U.h>`) | `Adafruit_TSL2561_Unified tsl(TSL2561_ADDR_FLOAT, 12345)` (or `_LOW`, 0x29, `_HIGH`, 0x49, as the ADDR pin is wired), `begin()`, `enable()`, `disable()`, `enableAutoRange(on)`, `setIntegrationTime(TSL2561_INTEGRATIONTIME_13MS` … `_402MS)`, `setGain(TSL2561_GAIN_1X` or `_16X)`, `getLuminosity(&broadband, &ir)`, `calculateLux(broadband, ir)` (the datasheet's integer sum), `getEvent(&event)` (`event.light` in lux, 0 when it saturates), `setInterruptControl`, `setInterruptThreshold`, `clearLevelInterrupt`. Each reading waits for the integration time. |
| `Adafruit_VEML7700` (`<Adafruit_VEML7700.h>`)      | `begin()`, `readLux(VEML_LUX_NORMAL` / `VEML_LUX_CORRECTED` / `VEML_LUX_AUTO` / `VEML_LUX_NORMAL_NOWAIT` / `VEML_LUX_CORRECTED_NOWAIT)` (AUTO picks the gain and time, and applies the app note's correction above 1000 lx), `readALS()`, `readWhite()`, `setGain(VEML7700_GAIN_1_8` … `_2)`, `setIntegrationTime(VEML7700_IT_25MS` … `_800MS)`, their getters, `getResolution()`, `enable`, `powerSaveEnable`, `setPowerSaveMode`, `interruptEnable`, `setLowThreshold`, `setHighThreshold`, `interruptStatus()`. |
| `Adafruit_AS7341` (`<Adafruit_AS7341.h>`)          | `begin(address = 0x39)`, `setATIME(n)`, `setASTEP(n)` (it measures for (ATIME + 1) × (ASTEP + 1) × 2.78 µs), `setGain(AS7341_GAIN_0_5X` … `_512X)`, `getTINT()`, `readAllChannels()` (F1–F4 then F5–F8, through the chip's SMUX), `getChannel(AS7341_CHANNEL_415nm_F1` … `_680nm_F8`, `_CLEAR`, `_NIR)`, `toBasicCounts(raw)`, `startReading()`, `checkReadingProgress()`, `enableLED(on)`, `setLEDCurrent(mA)`. The counts follow the **Colour** set in the Settings panel. |
| `MPU9250` (`<MPU9250.h>`, hideakitai's)            | `MPU9250 mpu;`, `setup(0x68)` (it checks the MPU9250 and its AK8963 compass at 0x0C, and waits for them to start), `update()` (true with new data), `getYaw()`, `getPitch()`, `getRoll()` (degrees), `getAccX()`… (g), `getGyroX()`… (°/s), `getMagX()`… (µT), `getLinearAccX()`…, `getQuaternionW()`…, `getTemperature()`, `isConnected()`, `isConnectedMPU9250()`, `isConnectedAK8963()`, `setMagneticDeclination`, `selectFilter`, `calibrateAccelGyro()`, `calibrateMag()`, `sleep`. |
| `Adafruit_BNO055` (`<Adafruit_BNO055.h>`)          | `Adafruit_BNO055 bno(55, 0x28, &Wire)` (0x29 with ADR high), `begin()` (the chip takes about 650 ms to start), `setExtCrystalUse(on)`, `getEvent(&event)` (`event.orientation.x` is the heading, `.y` the roll and `.z` the pitch, in degrees), `getTemp()`, `getCalibration(&sys, &gyro, &accel, &mag)`, `isFullyCalibrated()`, `getSystemStatus(&status, &test, &error)`, `setMode(OPERATION_MODE_NDOF`…`)`, `getMode()`, `enterSuspendMode()`, `enterNormalMode()`. |
| `RevEng_PAJ7620` (`<RevEng_PAJ7620.h>`)            | `RevEng_PAJ7620 sensor = RevEng_PAJ7620();`, `begin()`, `readGesture()` gives a `Gesture`: `GES_NONE`, `GES_UP`, `GES_DOWN`, `GES_LEFT`, `GES_RIGHT`, `GES_FORWARD`, `GES_BACKWARD`, `GES_CLOCKWISE`, `GES_ANTICLOCKWISE`, `GES_WAVE` (reading clears it, as on the chip). `clearGesture()`, `getWaveCount()`, `setGestureMode()`, `enable()`, `disable()`, `isInterruptEnabled()`, `invertXAxis()`, `invertYAxis()`. INT goes LOW while a gesture waits to be read. |
| `TFLI2C` (`<TFLI2C.h>`, Bud Ryerson's)             | `getData(dist, addr)` (or `getData(dist, flux, temp, addr)`) fills the variables passed to it, in cm, and returns false when nothing answers or the signal is too weak. `Get_Frame_Rate(fps, addr)`, `Get_Time(time, addr)`, `Set_Frame_Rate`, `Soft_Reset`, `Hard_Reset`, `Save_Settings`, `Set_I2C_Addr`, `Set_Enable`, `Set_Disable`, `Set_Cont_Mode`, `Set_Trig_Mode`, `Set_Trigger`. The TF-Luna is on I2C (at 0x10) only with its **CONFIG** pin on GND, and has no pull-ups of its own. |
| `INA226` (`<INA226.h>`, Rob Tillaart's)            | `INA226 INA(0x40)`, `begin()`, `setMaxCurrentShunt(maxCurrent, shunt)` (0 when it worked; an error when maxCurrent × shunt is over 81.9 mV), `getBusVoltage()`, `getShuntVoltage()`, `getCurrent()`, `getPower()` and their `_mV`, `_uV`, `_mA`, `_uA`, `_mW`, `_uW` forms, `isConversionReady()`, `setAverage`, `setMode`, `shutDown`, `setAlertRegister`, `setAlertLimit`, `getAlertFlag`, `getManufacturerID()`, `getDieID()`. |

**References.** `TFLI2C`'s `getData(dist, addr)` takes C++ references: the variables are passed without `&`, and it fills the ones before the address. Other libraries' out-parameters are C pointers and need `&`.

The GUVA-S12SD UV sensor and the ADXL335 accelerometer have no library: read their outputs with `analogRead`. The GUVA-S12SD gives 0.1 V for each step of the UV index. The ADXL335's **X**, **Y** and **Z** are each 1.65 V with no pull, and 0.33 V more for each g. The JSN-SR04T works like the HC-SR04: a 10 µs pulse on **Trig**, then `pulseIn` on **Echo**; it can't hear echoes from closer than about 25 cm. The slotted speed sensor's **OUT** pulses 20 times a turn of its encoder wheel: count the pulses with `attachInterrupt`. With **CONFIG** left open the TF-Luna sends a 9-byte frame (`0x59 0x59`, distance low and high byte, strength, temperature and a checksum) 100 times a second at 115200 baud on **TXD**: read them with `Serial1` (or `SoftwareSerial`), as from any other serial part.
### Body, temperature and air sensors

Six libraries for the #281 sensors follow the real ones closely enough that their example sketches run unchanged. The I2C ones talk through `Wire`, the MAX31865 through SPI on its own Pins, and the PMS5003 and MH-Z19 on a serial port such as `Serial1` on the Mega-style board, begun at 9600 baud. A sensor on the wrong address, with its lines swapped, or without a common ground doesn't answer, and the **Diagnosis** panel says why. Each sensor reads its Stimuli with the real part's curve, warm-up and update rate.

```c
#include <PMS.h>

PMS pms(Serial1);
PMS::DATA data;

void setup() {
  Serial.begin(9600);
  Serial1.begin(9600);
}

void loop() {
  if (pms.read(data)) {
    Serial.println(data.PM_AE_UG_2_5);   // µg/m³ of PM2.5, once a second
  }
}
```

| Class (include)                                         | Methods |
| ------------------------------------------------------- | ------- |
| `Adafruit_MLX90614` (`<Adafruit_MLX90614.h>`)           | `Adafruit_MLX90614 mlx = Adafruit_MLX90614();`, `begin(address = 0x5A)`, `readObjectTempC()`, `readAmbientTempC()`, `readObjectTempF()`, `readAmbientTempF()`, `readEmissivity()`, `writeEmissivity(e)`, `readEmissivityReg()`, `writeEmissivityReg(r)`. Each read is an SMBus word with its PEC; readings are ready 0.25 s after power-up. |
| `Adafruit_AMG88xx` (`<Adafruit_AMG88xx.h>`)             | `begin(address = 0x69)` (it waits 100 ms), `readPixels(buf, size = 64)` fills a `float` array with °C, row by row, `readPixelsRaw(buf, size)`, `readThermistor()`, `setMovingAverageMode(on)`, `enableInterrupt()`, `disableInterrupt()`, `getInterrupt(buf)`. A new picture comes ten times a second. |
| `Adafruit_MAX31865` (`<Adafruit_MAX31865.h>`)           | `Adafruit_MAX31865 thermo(cs)` on the hardware SPI port, or `(cs, mosi, miso, clk)` on those Pins. `begin(MAX31865_2WIRE` / `_3WIRE` / `_4WIRE)`, `readRTD()` (15 bits; it biases the probe and waits for a one-shot conversion, about 75 ms), `temperature(RNOMINAL, RREF)` (°C, by the Callendar–Van Dusen sums Adafruit's library uses), `calculateTemperature(rtd, RNOMINAL, RREF)`, `readFault()`, `clearFault()`, `enableBias`, `autoConvert`, `enable50Hz`, `setWires`, `setThresholds(lower, upper)`, `getLowerThreshold()`, `getUpperThreshold()`. |
| `PMS` (`<PMS.h>`, fu-hsi's)                             | `PMS pms(Serial1)`, `PMS::DATA data;`, `read(data)` (true when a whole frame has arrived), `readUntil(data, timeout = 1000)` (waits), `activeMode()`, `passiveMode()`, `requestRead()`, `sleep()`, `wakeUp()`. `data.PM_SP_UG_1_0`, `_2_5`, `_10_0` (standard particle) and `data.PM_AE_UG_1_0`, `_2_5`, `_10_0` (atmospheric), in µg/m³. The fan takes 30 seconds to settle: until then the readings climb towards the true level. |
| `MHZ19` (`<MHZ19.h>`, WifWaf's)                         | `MHZ19 myMHZ19;`, `begin(Serial1)`, `getCO2()` (ppm), `getTemperature()`, `autoCalibration(on = true)`, `calibrate()`, `setRange(r)`, `getRange()`, `verify()`; after each call `myMHZ19.errorCode` is `RESULT_OK` (1), or `RESULT_TIMEOUT` (2) when no answer came within 500 ms, `RESULT_CRCERR`, `RESULT_MATCH`. It reads 400 ppm while it preheats (one minute). |
| `SensirionI2CScd4x` (`<SensirionI2CScd4x.h>`)           | `begin(Wire)`, `startPeriodicMeasurement()`, `stopPeriodicMeasurement()` (waits 500 ms), `startLowPowerPeriodicMeasurement()`, `getDataReadyFlag(ready)`, `readMeasurement(co2, temperature, humidity)` (every 5 s), `getSerialNumber(a, b, c)`, `setTemperatureOffset`, `getTemperatureOffset(t)`, `setSensorAltitude`, `setAmbientPressure`, `setAutomaticSelfCalibration`, `performSelfTest(result)`, `performFactoryReset()`, `reinit()`. Each returns an error code: 0 when the sensor answered. |

**Out-parameters without `&`.** As in Sensirion's library, `getDataReadyFlag(ready)` and `readMeasurement(co2, temperature, humidity)` fill the variables you pass, with no `&`: they are C++ references. Only these library methods do this. **Nested class.** `PMS::DATA` is the only nested class name in the subset: declare one (`PMS::DATA data;`) and read its fields with dots.

The pulse sensor, AD8232 and GP2Y1010 need no library. Read the pulse sensor's **S** and the AD8232's **OUTPUT** with `analogRead`: the pulse sensor sits at half the supply and rises and falls about a third of it with each beat; the AD8232 gives the ECG trace (P wave, tall R peak, T wave), and its **LO+** and **LO−** read HIGH when a pad comes off. For the GP2Y1010, drive **LED** LOW, wait `delayMicroseconds(280)`, read **Vo** with `analogRead` (about 0.9 V in clean air and 0.5 V more for each 0.1 mg/m³ of dust), then drive LED HIGH again. The MH-Z19's **PWM** pin can be read with `pulseIn`: HIGH for 2 ms plus 1 ms for every 5 ppm, once every 1004 ms. The MQ gas sensors are read with `analogRead` and `digitalRead`, as above.

### Adafruit_PWMServoDriver (the PCA9685)

```c
#include <Wire.h>
#include <Adafruit_PWMServoDriver.h>

Adafruit_PWMServoDriver pwm = Adafruit_PWMServoDriver(0x40);

void setup() {
  pwm.begin();
  pwm.setPWMFreq(50);               // servos want a pulse every 20 ms
  pwm.writeMicroseconds(0, 1500);   // channel 0: the middle
}
```

| Method                            | What it does                                                                |
| --------------------------------- | --------------------------------------------------------------------------- |
| `pwm.begin()`                     | Starts I2C and wakes the chip.                                              |
| `pwm.setPWMFreq(hz)`              | Sets the frequency of all 16 channels (24 to 1526 Hz).                      |
| `pwm.setPWM(ch, on, off)`         | The channel goes high at count `on` and low at count `off`, of 4096.        |
| `pwm.setPin(ch, value, invert)`   | A duty of `value` out of 4095.                                              |
| `pwm.writeMicroseconds(ch, us)`   | A pulse `us` long: 1000 to 2000 for most servos.                            |
| `pwm.getPWM(ch)`, `pwm.readPrescale()` | Read back what the chip holds.                                         |

`reset`, `sleep`, `wakeup`, `setOutputMode`, `setOscillatorFrequency` and `getOscillatorFrequency` work as in the real library. The servos take their power from the board's V+ terminal, not from VCC. A continuous-rotation servo turns forwards for pulses longer than 1.5 ms, backwards for shorter ones, and stops at 1.5 ms.

### Adafruit_DRV2605 (the haptic driver)

```c
#include <Wire.h>
#include <Adafruit_DRV2605.h>

Adafruit_DRV2605 drv;

void setup() {
  drv.begin();
  drv.selectLibrary(1);
  drv.setMode(DRV2605_MODE_INTTRIG);
  drv.setWaveform(0, 47);  // effect 47: a buzz
  drv.setWaveform(1, 0);   // the end of the sequence
  drv.go();
}
```

| Method                            | What it does                                                                |
| --------------------------------- | --------------------------------------------------------------------------- |
| `drv.begin()`                     | Starts I2C, finds the chip at 0x5A and sets it up. `false` if it isn't there. |
| `drv.setWaveform(slot, effect)`   | Puts an effect (1 to 123) in one of the 8 slots of the sequence; 0 ends it. |
| `drv.selectLibrary(n)`            | Picks an effect library (1 to 5 for the ERM motors here).                    |
| `drv.go()`, `drv.stop()`          | Plays the sequence, or stops it.                                            |
| `drv.setMode(mode)`               | `DRV2605_MODE_INTTRIG` (play on `go`), `DRV2605_MODE_EXTTRIGEDGE` or `DRV2605_MODE_EXTTRIGLVL` (play from the IN pin), or `DRV2605_MODE_REALTIME`. |
| `drv.setRealtimeValue(v)`         | In real-time mode, drives the motor at `v` (0 to 127).                      |
| `drv.useERM()`, `drv.useLRA()`    | The kind of motor. The vibration motor here is an ERM.                      |
| `drv.readRegister8(r)`, `drv.writeRegister8(r, v)` | Reads or writes one of the chip's registers.               |

Clicks are short, buzzes and alerts last up to a second. If SDA and SCL are swapped, there are no pull-ups or there's no common ground, `begin()` gives `false` and **Why isn't it working?** says why.

### Keypad

The `Keypad` library scans a matrix keypad: it makes one column pin an `OUTPUT` LOW at a time, with every row pin an `INPUT_PULLUP`, and a row that reads LOW has its key pressed. It keeps up to 10 keys at once, waits 10 ms for a key to settle (debounce), and calls a key held for 500 ms `HOLD`.

```c
#include <Keypad.h>

const byte ROWS = 4;
const byte COLS = 3;
char keys[ROWS][COLS] = {
  {'1', '2', '3'},
  {'4', '5', '6'},
  {'7', '8', '9'},
  {'*', '0', '#'}
};
byte rowPins[ROWS] = {9, 8, 7, 6};
byte colPins[COLS] = {5, 4, 3};
Keypad keypad = Keypad(makeKeymap(keys), rowPins, colPins, ROWS, COLS);

void loop() {
  char key = keypad.getKey();
  if (key != NO_KEY) Serial.println(key);
}
```

| Method                       | What it does                                                                   |
| ---------------------------- | ------------------------------------------------------------------------------ |
| `Keypad k(makeKeymap(keys), rowPins, colPins, rows, cols)` | A keypad: the key map is a 2-D `char` array, the pins `byte` arrays. |
| `k.getKey()`                 | The key just pressed, or `NO_KEY` (0). Scans at most every 10 ms.              |
| `k.waitForKey()`             | Waits until a key is pressed and gives it. Nothing else runs meanwhile.        |
| `k.getState()`               | The first key's state: `IDLE`, `PRESSED`, `HOLD` or `RELEASED`.                |
| `k.keyStateChanged()`        | `true` if that state changed on the last scan.                                 |
| `k.isPressed(key)`           | `true` while `key` is pressed.                                                 |
| `k.getKeys()`                | Scans; `true` if any key changed state.                                        |
| `k.numKeys()`                | How many keys are down.                                                        |
| `k.setDebounceTime(ms)`, `k.setHoldTime(ms)` | Change the 10 ms and 500 ms.                                   |

Press three keys at three corners of a rectangle and the fourth corner reads pressed too: ghosting, as on a real keypad. A 1×4 keypad works as one row (its COM line) and four columns.

### Encoder

`Encoder knob(pinA, pinB);` counts a rotary encoder's quadrature pulses with pin interrupts, as Paul Stoffregen's library does: 4 counts for each click, up one way and down the other. Wire CLK and DT to two pins; the library turns on their pull-ups.

| Method                 | What it does                                   |
| ---------------------- | ---------------------------------------------- |
| `knob.read()`          | The count (a `long`).                          |
| `knob.write(n)`        | Sets the count.                                |
| `knob.readAndReset()`  | Gives the count and sets it to 0.              |

You can also count clicks yourself with `attachInterrupt` on CLK: when CLK changes, DT tells you which way it turned.

### Adafruit_MPR121 (the touch keypad)

```c
#include <Wire.h>
#include <Adafruit_MPR121.h>

Adafruit_MPR121 cap = Adafruit_MPR121();

void setup() {
  if (!cap.begin(0x5A)) Serial.println("No touch keypad found");
}

void loop() {
  uint16_t touched = cap.touched();   // one bit for each pad, 0 to 11
}
```

| Method                          | What it does                                                             |
| ------------------------------- | ------------------------------------------------------------------------ |
| `cap.begin(address)`            | Starts I2C, resets and sets up the chip (0x5A unless you give another); `false` if it doesn't answer. |
| `cap.touched()`                 | A bit for each pad being touched.                                        |
| `cap.filteredData(pad)`, `cap.baselineData(pad)` | The pad's reading and its untouched level (a touch makes the reading drop). |
| `cap.setThresholds(touch, release)` | How far the reading must drop to count as a touch, and rise to let go. |
| `cap.readRegister8(r)`, `readRegister16(r)`, `writeRegister(r, v)` | The chip's registers. |

The board's IRQ pin goes LOW when a touch starts or ends, and lets go when `touched()` is read: wire it to an interrupt pin to wake on a touch.

### I/O expanders, the ADC, the DAC and the EEPROM

```c
#include <Wire.h>
#include <Adafruit_MCP23X17.h>

Adafruit_MCP23X17 mcp;

void setup() {
  mcp.begin_I2C(0x20);          // A2-A0 on GND
  mcp.pinMode(0, OUTPUT);       // GPA0
  mcp.pinMode(8, INPUT_PULLUP); // GPB0, a button to GND
}

void loop() {
  mcp.digitalWrite(0, !mcp.digitalRead(8));
}
```

| Class                                   | What it has                                                                                                   |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `PCF8574` (`<PCF8574.h>`)               | `PCF8574 pcf(0x20)`, `begin(value)`, `isConnected()`, `read8()`, `read(pin)`, `value()`, `write8(value)`, `write(pin, value)`, `valueOut()`, `toggle(pin)`, `toggleMask(mask)`, `shiftLeft(n)`, `shiftRight(n)`, `rotateLeft(n)`, `rotateRight(n)`, `reverse()`, `setButtonMask(mask)`, `readButton8()`, `readButton(pin)`, `getAddress()`, `lastError()`. A pin written `HIGH` is a weak pull-up (an input); `LOW` sinks current, so wire LEDs from 5 V to the pin. |
| `Adafruit_MCP23X17` (`<Adafruit_MCP23X17.h>`) | `begin_I2C(address)`, `pinMode(pin, mode)`, `digitalRead(pin)`, `digitalWrite(pin, value)` (pins 0–7 are GPA0–7, 8–15 GPB0–7), `readGPIOA()`, `writeGPIOA(v)`, `readGPIOB()`, `writeGPIOB(v)`, `readGPIOAB()`, `writeGPIOAB(v)`, `readGPIO(port)`, `writeGPIO(v, port)`, `setupInterrupts(mirroring, openDrain, polarity)`, `setupInterruptPin(pin, CHANGE or LOW or HIGH)`, `disableInterruptPin(pin)`, `getLastInterruptPin()` (255 for none), `getCapturedInterrupt()`, `clearInterrupts()`. |
| `Adafruit_ADS1115` (`<Adafruit_ADS1X15.h>`) | `begin(address)`, `setGain(GAIN_TWOTHIRDS` … `GAIN_SIXTEEN)`, `getGain()`, `setDataRate(RATE_ADS1115_8SPS` … `_860SPS)`, `readADC_SingleEnded(channel)`, `readADC_Differential_0_1()` (and `_0_3`, `_1_3`, `_2_3`), `computeVolts(counts)`, `startADCReading(mux, continuous)`, `conversionComplete()`, `getLastConversionResults()`, `startComparator_SingleEnded(channel, threshold)`. A read waits for its conversion (7.8 ms at the default 128 samples a second). |
| `Adafruit_MCP4725` (`<Adafruit_MCP4725.h>`) | `begin(address)` (0x62 by default), `setVoltage(value, writeEEPROM)`: `value` 0–4095 sets the output to VCC × value / 4096; `true` also stores it for the next power-up. |

The 24LC256 EEPROM has no library: talk to it with `Wire`, as most sketches do. A write sends the two address bytes, then up to 30 data bytes in the same 64-byte page; then wait 5 ms (the chip doesn't answer while it writes). A read sends the two address bytes, then `Wire.requestFrom`:

```c
Wire.beginTransmission(0x50);
Wire.write(address >> 8);
Wire.write(address & 0xFF);
Wire.write(value);
Wire.endTransmission();
delay(5);
```

What the EEPROM holds stays for the whole Run, even when its power goes off and on.

### WiFi and HTTPClient

```c
#include <WiFi.h>
#include <HTTPClient.h>

HTTPClient http;

void setup() {
  WiFi.begin("Bench", "password");
  while (WiFi.status() != WL_CONNECTED) delay(250);
  http.begin("http://sparkbench.local/weather");
  int code = http.POST("t=21");   // 200
  http.end();
}
```

| Call                          | What it does                                                                  |
| ----------------------------- | ----------------------------------------------------------------------------- |
| `WiFi.begin(name, password)`  | Joins the pretend network. It takes 2 s of simulated time.                    |
| `WiFi.status()`               | `WL_CONNECTED` once joined, `WL_DISCONNECTED` until then.                     |
| `WiFi.localIP()`              | the board's address, such as `192.168.4.10`                                   |
| `http.begin(url)`             | Sets the address of the next request.                                         |
| `http.POST(body)`             | Sends `body` to the path. The pretend server keeps the last body per path and answers 200. |
| `http.GET()`                  | Asks for the path: 200 with the last body posted there, or 404.              |
| `http.getString()`            | The answer's body.                                                            |
| `http.end()`                  | Finishes the request.                                                         |

On the ESP boards the same header gives `ESP`:

| Call                          | What it does                                                                  |
| ----------------------------- | ----------------------------------------------------------------------------- |
| `ESP.deepSleep(µs)`           | Deep sleep: the Program stops and the Pins float. When the time is up the ESP8266 pulses GPIO 16 (`D0`) LOW: only with `D0` wired to `RST` does the Program start again, as on the real chip. `ESP.deepSleep(0)` sleeps for ever. |
| `ESP.restart()`               | Starts the Program again from the top.                                        |
| `ESP.getFreeHeap()`, `ESP.getChipId()` | The free memory (bytes) and a chip number.                            |

The network and its server are part of the Run: nothing leaves your browser, and Reset empties the server. Every request shows in the **Network monitor**, and boards on the same Bench can read what others posted.

### SPI

```c
#include <SPI.h>

void setup() {
  pinMode(10, OUTPUT);
  SPI.begin();
  SPI.beginTransaction(SPISettings(1000000, MSBFIRST, SPI_MODE0));
  digitalWrite(10, LOW);         // chip select: talk to this device
  byte reply = SPI.transfer(0x9F);
  digitalWrite(10, HIGH);
  SPI.endTransaction();
}
```

| Call                                      | What it does                                                                  |
| ----------------------------------------- | ----------------------------------------------------------------------------- |
| `SPI.begin()`                             | Starts the bus on the board's SPI pins (Uno D13 SCK, D11 MOSI, D12 MISO). On an ESP32-style board `SPI.begin(sck, miso, mosi, ss)` picks the pins. |
| `SPI.beginTransaction(SPISettings(hz, order, mode))` | Sets the speed, bit order (`MSBFIRST`, `LSBFIRST`) and mode (`SPI_MODE0` to `SPI_MODE3`). |
| `SPI.transfer(b)`                         | Sends a byte and gives the byte that came back on MISO (0 if nothing answered). |
| `SPI.transfer(buffer, count)`             | Sends `count` bytes from an array; the replies replace them.                  |
| `SPI.transfer16(w)`                       | Sends two bytes.                                                              |
| `SPI.endTransaction()`, `SPI.end()`       | Finish.                                                                       |
| `setBitOrder`, `setDataMode`, `setClockDivider` | The older way to set the same things.                                   |

The bus is simulated message by message: what you send while chip select (CS) is LOW reaches every powered device whose CS is LOW and whose SCK, MOSI and ground are joined to the board's. Nothing arrives if CS isn't on a board pin, MOSI and MISO are swapped, SCK isn't wired, the mode is one the device doesn't take, or there's no common ground; the Diagnoses panel says which. The oscilloscope draws the bytes as an idealised waveform.

Boards' SPI pins: Uno and Nano D13/D11/D12 (CS D10), Mega 52/51/50 (53), ESP32-style 18/23/19 (5), Pico-style GP18/GP19/GP16 (GP17) and GP10/GP11/GP12 (GP13), Blue Pill PA5/PA7/PA6 (PA4). Each board's datasheet lists them.

### Data converters and memory chips (#277)

The **MCP3008** ADC has a library that mirrors Adafruit_MCP3008:

```c
#include <Adafruit_MCP3008.h>

Adafruit_MCP3008 adc;

void setup() {
  Serial.begin(9600);
  adc.begin();                     // hardware SPI, CS on the board's SS pin (Uno D10)
}

void loop() {
  Serial.println(adc.readADC(0));  // 0–1023: CH0 against VREF
  delay(200);
}
```

| Call                                  | What it does |
| ------------------------------------- | ------------ |
| `adc.begin()`, `adc.begin(cs)`        | Hardware SPI, with CS on the board's SS pin or on `cs`. |
| `adc.begin(sck, mosi, miso, cs)`      | Any four pins (software SPI). |
| `adc.readADC(channel)`                | Reads CH0–CH7: 0 to 1023, where 1023 is the voltage on VREF. 0 if nothing answered; −1 for a channel outside 0–7. |
| `adc.readADCDifference(pair)`         | Reads a pair: 0 is CH0 − CH1, 1 is CH1 − CH0, 2 is CH2 − CH3 … 7 is CH7 − CH6. |

Each reading is one SPI message with CS LOW, as the real library sends it. The chip is simulated bit by bit within the message: it waits for a start bit on DIN, reads the channel, then sends a null bit and ten data bits on DOUT. So the three bytes `0x01, 0x80 | channel << 4, 0x00` that many examples send with `SPI.transfer` work too.

The **MCP4131** digital potentiometer and the **23LC1024** SRAM have no library: talk to them with `SPI.transfer` between `digitalWrite(cs, LOW)` and `digitalWrite(cs, HIGH)`, as their datasheets do. A message may take several `SPI.transfer` calls; it ends when CS goes HIGH.

| Chip       | Message (bytes sent with CS LOW) | What it does |
| ---------- | -------------------------------- | ------------ |
| MCP4131    | `0x00`, then 0–128               | Moves the wiper: 0 is at P0B, 128 at P0A. It starts at 64. |
| MCP4131    | `0x04` / `0x08`                  | One step up / down. |
| 23LC1024   | `0x02`, three address bytes, data … | Writes bytes from that address (0x00000–0x1FFFF), counting up. |
| 23LC1024   | `0x03`, three address bytes, then `0` for each byte | Reads them back: each `SPI.transfer(0)` gives the next byte. |
| 23LC1024   | `0x01`, mode / `0x05`            | Sets / reads the mode: `0x40` sequential (the start-up mode), `0x80` page (32 bytes), `0x00` one byte. |

The 23LC1024's HOLD pin must be tied HIGH (to VCC), or the chip pauses and ignores the clock; the Diagnoses panel says so.

The **ADC0804** and **DAC0808** are parallel chips: no bus, just `digitalWrite` and `digitalRead`. For the ADC0804, pulse WR LOW then HIGH to start a reading, wait for INTR to go LOW (`while (digitalRead(intr) == HIGH) {}`), pull RD LOW, read DB0–DB7 with `digitalRead`, and set RD HIGH again. A reading takes about 100 µs. For the DAC0808, write the number's bits to A1 (the top bit) … A8.

### Audio modules: ESP_I2S, SD and Adafruit_VS1053 (#287)

The **MAX98357** I2S amplifier takes sound as numbers. `ESP_I2S.h` mirrors the ESP32 Arduino core's I2S library:

```c
#include <ESP_I2S.h>

I2SClass i2s;
uint8_t buffer[400];

void setup() {
  i2s.setPins(21, 22, 23);   // BCLK, LRC (word select), DIN
  i2s.begin(I2S_MODE_STD, 8000, I2S_DATA_BIT_WIDTH_16BIT, I2S_SLOT_MODE_MONO);
}

void loop() {
  i2s.write(buffer, 400);    // 200 16-bit samples, low byte first
}
```

| Call                                     | What it does |
| ---------------------------------------- | ------------ |
| `i2s.setPins(bclk, ws, dout)`, `i2s.setPins(bclk, ws, dout, din)` | The I2S Pins, by GPIO number. |
| `i2s.begin(I2S_MODE_STD, rate, bits, slots)` | Starts it: `I2S_DATA_BIT_WIDTH_16BIT` (or `_8BIT`, `_24BIT`, `_32BIT`), `I2S_SLOT_MODE_MONO` or `I2S_SLOT_MODE_STEREO`. False for any other mode. |
| `i2s.write(byte)`, `i2s.write(buffer, size)` | Sends bytes: little-endian samples, left then right in stereo. It waits while the DMA buffers are full, as the real driver blocks. |
| `i2s.read()`, `i2s.readBytes(buffer, size)`, `i2s.available()` | Reads from an I2S microphone on DIN. |
| `i2s.availableForWrite()`, `i2s.end()`   | Room left in the current block; stops I2S. |

The amplifier plays what it gets on the page's one sound output (turn the sound on). Its **SD** Pin picks the channel by voltage (open: left and right mixed; HIGH: left; about 1 V: right; LOW: off) and **GAIN** the loudness (open 9 dB, GND 12 dB, VIN 6 dB, through 100 kΩ 15 or 3 dB). BCLK and LRC swapped, or no common ground, and nothing plays: the Diagnoses panel says why.

The **VS1053** MP3 decoder board has a library that mirrors Adafruit_VS1053, with `SD.h` for its microSD card. The card holds four short tracks, `/track001.mp3` to `/track004.mp3`:
### SD (microSD card)

```c
#include <SPI.h>
#include <SD.h>

void setup() {
  Serial.begin(9600);
  if (!SD.begin(4)) {            // CS on D4
    Serial.println("No card");
    return;
  }
  File f = SD.open("log.csv", FILE_WRITE);
  if (f) {                       // false if it couldn't open
    f.println("seconds,celsius");
    f.close();                   // the text reaches the card here
  }
}
```

| Call                              | What it does                                                                  |
| --------------------------------- | ----------------------------------------------------------------------------- |
| `SD.begin(cs)`                    | Starts the card on the board's SPI Pins with CS on `cs` (D10 if left out): true if a card answered. |
| `SD.open(path)`, `SD.open(path, mode)` | Gives a `File`. `FILE_READ` (the default) reads from the start; `FILE_WRITE` makes the file if needed and adds to its end; `FILE_APPEND` is the same; `O_WRITE \| O_CREAT \| O_TRUNC` starts it empty. A folder's `File` lists its contents with `openNextFile()`. |
| `SD.exists(path)`, `SD.remove(path)`, `SD.mkdir(path)`, `SD.rmdir(path)` | Check, remove, make (with any missing parent folders) and remove (empty) folders. |
| `f.print`, `f.println`, `f.write(b)` | Write, as `Serial` does.                                                   |
| `f.read()`, `f.peek()`, `f.available()` | Read a byte (−1 at the end), look at the next, count what's left.       |
| `f.readString()`, `f.readStringUntil(c)`, `f.parseInt()`, `f.parseFloat()` | Read text and numbers, as from `Serial`. |
| `f.size()`, `f.position()`, `f.seek(n)`, `f.name()`, `f.isDirectory()` | About the file.                                     |
| `f.flush()`, `f.close()`          | Send what's written to the card. Until then it waits in a 512-byte buffer, as in the real library: a full buffer goes on its own. |

`File f = SD.open(...)` declares a `File`; `f = SD.open(...)` reuses one, and `if (f)` is true when it opened. Paths use `/` and FAT matches names without regard to case.

The card is pretend (ADR-0107): a FAT-like filesystem of up to 1,000,000 bytes that lives in the Run. Reset empties it; taking the card out (the module's **Card inserted** Stimulus) or cutting its power keeps its files, and `SD.begin` must be called again. The **SD card** panel lists the files, shows their text and downloads them. The module needs 5 V on VCC (its regulator makes the card's 3.3 V); on 3.3 V the card stays silent and a Diagnosis says why. Without MISO wired, `SD.begin` is false.

### Graphic screens

Every graphic screen library draws with the same calls as `Adafruit_SSD1306` (Adafruit GFX): `fillScreen`, `drawPixel`, `drawLine`, `drawFastHLine`, `drawFastVLine`, `drawRect`, `fillRect`, `drawRoundRect`, `fillRoundRect`, `drawCircle`, `fillCircle`, `drawTriangle`, `fillTriangle`, `drawBitmap`, `setCursor`, `setTextSize`, `setTextColor`, `setTextWrap`, `print`, `println`, `setRotation`, `getRotation`, `width` and `height`.

| Declare                                                           | Start                        | Notes |
| ----------------------------------------------------------------- | ---------------------------- | ----- |
| `Adafruit_SSD1306 display(128, 64, &SPI, dc, rst, cs);`           | `display.begin(SSD1306_SWITCHCAPVCC)` | The 7-pin SPI OLED on hardware SPI. `(128, 64, mosi, sclk, dc, rst, cs)` uses any pins. `display()` sends the drawing. |
| `Adafruit_SSD1306 display(128, 32, &Wire, -1);`                   | `display.begin(SSD1306_SWITCHCAPVCC, 0x3C)` | The 128×32 OLED. |
| `Adafruit_SH1106G display(128, 64, &Wire, -1);`                   | `display.begin(0x3C, true)`  | The 1.3" OLED. Colours `SH110X_WHITE`, `SH110X_BLACK`. Driving it with the SSD1306 library shifts the picture 2 columns, as on real hardware. |
| `Adafruit_PCD8544 display(dc, cs, rst);`                          | `display.begin()`, `display.setContrast(60)` | The Nokia 5110 (84×48) on hardware SPI, 3.3 V. `(sclk, din, dc, cs, rst)` uses any pins. Colours `BLACK`, `WHITE`. `display()` sends the drawing. |
| `Adafruit_ST7735 tft(cs, dc, rst);`                               | `tft.initR(INITR_BLACKTAB)`  | The 1.8" TFT (128×160). Draws as it goes, no `display()`. `INITR_GREENTAB` sends RGB, the other tabs BGR: if red and blue are swapped, change the tab (or the part's Colour order Setting). Colours are RGB565: `ST77XX_RED` … or `tft.color565(r, g, b)`. |
| `Adafruit_ILI9341 tft(cs, dc, rst);`                              | `tft.begin()`                | The 2.4" TFT (240×320). Colours `ILI9341_RED` …; `setRotation(1)` is landscape. |
| `GxEPD2_BW<GxEPD2_290_T94, GxEPD2_290_T94::HEIGHT> display(GxEPD2_290_T94(cs, dc, rst, busy));` | `display.init()` | The 2.9" e-paper (296×128). Draw between `firstPage()` and `while (display.nextPage())`, or call `display.display()`. A full refresh takes about 2 s (BUSY is HIGH meanwhile); `setPartialWindow` makes it quicker. The picture stays with the power off. `hibernate()` puts the panel to sleep. Colours `GxEPD_BLACK`, `GxEPD_WHITE`. |

| `Adafruit_ST7789 tft(cs, dc, rst);`                               | `tft.init(240, 240)`         | The 240×240 ST7789 TFT, an IPS panel: the library turns its inversion on for you. The common module has no CS Pin: pass `-1` and `tft.init(240, 240, SPI_MODE3)`. `(cs, dc, mosi, sclk, rst)` uses any pins. Colours `ST77XX_RED` … or `tft.color565(r, g, b)`. Its BLK Pin is pulled up on the module: wired LOW, the backlight goes out. |
| `Adafruit_GC9A01A tft(cs, dc, rst);`                              | `tft.begin()`                | The round 240×240 GC9A01 TFT. Only the circle inside the square shows. Colours `GC9A01A_RED` …. Its Pins are printed SCL and SDA, but it is SPI: SCL is the clock, SDA the data in (MOSI). |

`invertDisplay`, `setContrast` (OLEDs, Nokia), `enableDisplay` and `enableSleep` (TFTs) work too.

The 128×64 ST7920 graphic LCD uses U8g2 in its serial mode (its PSB Pin wired LOW; left open it is pulled HIGH, the LCD waits for parallel data, and a Diagnosis says so): **E** is the clock, **R/W** the data and **RS** the chip select (active HIGH). Declare `U8G2_ST7920_128X64_F_SW_SPI u8g2(U8G2_R0, clock, data, cs, reset);` (any pins; `reset` may be left out or `U8X8_PIN_NONE`) or `U8G2_ST7920_128X64_F_HW_SPI u8g2(U8G2_R0, cs, reset);` (hardware SPI). `_1_` in place of `_F_` is the page-buffer form. Start with `u8g2.begin()`. Draw into the buffer with `clearBuffer`, `drawStr(x, y, "text")` (y is the text's baseline, unless `setFontPosTop()`), `drawUTF8`, `print`, `setCursor`, `setFont` (fonts are kept but drawn at a size near theirs), `setDrawColor`, `drawPixel`, `drawLine`, `drawHLine`, `drawVLine`, `drawBox`, `drawFrame`, `drawRBox`, `drawRFrame`, `drawCircle`, `drawDisc`, `drawTriangle`, `getStrWidth`, `getDisplayWidth` and `getDisplayHeight`; then `sendBuffer()` sends it. The page loop `firstPage()` … `while (u8g2.nextPage())` works too. `clearDisplay`, `setPowerSave` and `setContrast` are accepted.

### XPT2046_Touchscreen

```c
XPT2046_Touchscreen ts(4);   // T_CS on pin 4 (T_IRQ as a second value)

void setup() { ts.begin(); }
void loop() {
  if (ts.touched()) {
    int x = ts.getX();   // 0 to 4095
    int y = ts.getY();
  }
}
```

The touch panel shares the SPI bus (wire T_CLK, T_DIN and T_DO to SCK, MOSI and MISO). `touched()`, `getX()`, `getY()`, `getZ()` and `tirqTouched()` read it; X and Y are 0 to 4095. During a Run, click the TFT's screen to press it there (or set the part's Touched, Touch X and Touch Y Stimuli).

### Character LCDs: LiquidCrystal and LiquidCrystal_I2C

```c
#include <LiquidCrystal_I2C.h>
LiquidCrystal_I2C lcd(0x27, 16, 2);   // address, columns, rows

void setup() {
  lcd.init();
  lcd.backlight();
  lcd.setCursor(0, 1);
  lcd.print("Hello");
}
```

`LiquidCrystal lcd(rs, en, d4, d5, d6, d7);` and `lcd.begin(16, 2);` drive the bare 16×2 LCD on six wires (also `(rs, rw, en, d4–d7)` and the 8-bit forms). Both have `clear`, `home`, `setCursor(col, row)`, `print`, `write`, `createChar(n, rows)` (then `setCursor` back to the screen, as on a real HD44780, and `write(n)`), `cursor`/`noCursor`, `blink`/`noBlink`, `display`/`noDisplay`, `scrollDisplayLeft`/`Right`, `leftToRight`/`rightToLeft` and `autoscroll`; the I2C one adds `backlight`/`noBacklight`. A backpack is usually at 0x27 or 0x3F. The bare LCD needs about 0.5 V on V0 to show anything (a 10 kΩ pot), and its backlight needs a resistor.

### LedControl and MD_Parola (MAX7219)

`LedControl lc(din, clk, cs, count);` then `lc.shutdown(0, false)`, `lc.setIntensity(0, 8)`, `lc.clearDisplay(0)`, `lc.setLed(0, row, col, true)`, `lc.setRow(0, row, B10100000)`, `lc.setColumn`, `lc.setDigit` and `lc.setChar`. Device 0 is the first on the chain.

`MD_Parola P(MD_MAX72XX::FC16_HW, cs, count);` uses hardware SPI: `P.begin()`, `P.displayText(text, PA_CENTER, speed, pause, PA_SCROLL_LEFT, PA_SCROLL_LEFT)`, then `P.displayAnimate()` in `loop()` (it's true when the animation has finished; `P.displayReset()` starts it again). `setIntensity`, `displayClear`, `setSpeed`, `setPause` and `setTextAlignment` work; the effects are `PA_PRINT`, `PA_SCROLL_LEFT`, `PA_SCROLL_RIGHT`, `PA_SCROLL_UP` and `PA_SCROLL_DOWN`.

### TM1637Display and Adafruit_AlphaNum4

`TM1637Display display(clk, dio);` then `setBrightness(0–7)`, `showNumberDec(n)`, `showNumberDecEx(n, 0b01000000)` (the colon), `setSegments(bytes, length, position)`, `encodeDigit(d)` and `clear()`. The TM1637's two wires are not I2C: CLK and DIO go to any pins, and swapping them shows nothing.

`Adafruit_AlphaNum4 alpha;` then `alpha.begin(0x70)` (0x70 to 0x77 by the part's address Setting), `writeDigitAscii(i, 'A')`, `writeDigitRaw(i, bits)`, `clear()` and `writeDisplay()` to send it; `setBrightness(0–15)` and `blinkRate(0–3)`.

### Adafruit_NeoPixel and FastLED

```c
#include <Adafruit_NeoPixel.h>
Adafruit_NeoPixel strip(12, 6, NEO_GRB + NEO_KHZ800);

void setup() {
  strip.begin();
  strip.setBrightness(50);
  strip.setPixelColor(0, strip.Color(255, 0, 0));
  strip.show();   // nothing changes until this
}
```

`Adafruit_NeoPixel` has `begin`, `show`, `setPixelColor(i, colour)` (or `(i, r, g, b)`), `getPixelColor`, `fill(colour, first, count)`, `clear`, `setBrightness(0–255)`, `numPixels`, `Color(r, g, b)`, `ColorHSV(hue, sat, val)` and `gamma32`.

FastLED's commonest calls work: `CRGB leds[12];`, `FastLED.addLeds<WS2812B, 6, GRB>(leds, 12);`, `leds[0] = CRGB::Red;` (or `CRGB(255, 0, 0)`, `CHSV(hue, 255, 255)`), `FastLED.setBrightness(50)`, `FastLED.show()`, `FastLED.clear()`, `fill_solid(leds, 12, CRGB::Blue)` and `fill_rainbow(leds, 12, hue, step)`.

APA102 (DotStar) LEDs have a clock wire as well as data, so they work at any speed: `FastLED.addLeds<APA102, DATA, CLOCK, BGR>(leds, 8);` (`DOTSTAR` and `SK9822` are the same). The order is usually `BGR`: a wrong order swaps red and blue, as on a real strip. Wiring CI and DI the wrong way round shows nothing, and a Diagnosis says why.

A frame passes along the chain: each LED takes its colour and sends the rest on through DOUT, so a ring wired to a strip carries on along it. Each LED draws up to 60 mA at full white, by brightness: 60 LEDs at full white is about 3.6 A, far more than a board's 5 V pin can give (that's a Fault). From a 3.3 V board into 5 V LEDs, the data is only just high enough (a Diagnosis suggests a level shifter). A 330 Ω resistor in the data wire and a 1000 µF capacitor across the LED supply are good practice.

### I/O expanders, ADC, DAC and EEPROM (I2C)

Each is a register model of the chip on the I2C bus, so a wrong address, missing pull-ups or a chip held in reset shows up as it would on a real bench. Each library call takes the bus time its bytes would take (about 90 µs a byte at 100 kHz).

```cpp
#include <PCF8574.h>
#include <Adafruit_MCP23X17.h>
#include <Adafruit_ADS1X15.h>
#include <Adafruit_MCP4725.h>

PCF8574 pcf(0x20);          // A0-A2 to GND: 0x20 to 0x27
Adafruit_MCP23X17 mcp;
Adafruit_ADS1115 ads;
Adafruit_MCP4725 dac;

void setup() {
  pcf.begin();              // all eight Pins 1 (weak pull-ups)
  pcf.write(4, LOW);        // P4 sinks an LED wired from the supply
  mcp.begin_I2C();          // 0x20; begin_I2C(0x21) for another
  mcp.pinMode(0, OUTPUT);   // Pins 0-7 are GPA0-GPA7, 8-15 GPB0-GPB7
  mcp.pinMode(8, INPUT_PULLUP);
  ads.setGain(GAIN_ONE);    // +/-4.096 V
  ads.begin();              // 0x48
  dac.begin(0x62);
}

void loop() {
  mcp.digitalWrite(0, mcp.digitalRead(8));
  float volts = ads.computeVolts(ads.readADC_SingleEnded(0));
  dac.setVoltage(volts / 4.096 * 4095, false);
}
```

| Class                 | Methods                                                                                                                                                                                       |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `PCF8574`             | `PCF8574(address)`, `begin(value)`, `isConnected()`, `read8()`, `read(pin)`, `value()`, `write8(b)`, `write(pin, level)`, `valueOut()`, `toggle(pin)`, `toggleMask(mask)`, `shiftLeft()`, `shiftRight()`, `rotateLeft()`, `rotateRight()`, `reverse()`, `select(pin)`, `selectN(n)`, `selectNone()`, `selectAll()`, `readButton(pin)`, `readButton8(mask)`, `setButtonMask(mask)`, `getButtonMask()`, `setAddress(a)`, `getAddress()`, `lastError()` |
| `Adafruit_MCP23X17`   | `begin_I2C(address)`, `pinMode(pin, mode)`, `digitalRead(pin)`, `digitalWrite(pin, level)`, `readGPIOA()`, `writeGPIOA(b)`, `readGPIOB()`, `writeGPIOB(b)`, `readGPIOAB()`, `writeGPIOAB(w)`, `readGPIO(port)`, `writeGPIO(b, port)`, `setupInterrupts(mirroring, openDrain, polarity)`, `setupInterruptPin(pin, mode)`, `disableInterruptPin(pin)`, `clearInterrupts()`, `getLastInterruptPin()`, `getCapturedInterrupt()` |
| `Adafruit_ADS1115`, `Adafruit_ADS1015` | `begin(address)`, `setGain(GAIN_TWOTHIRDS … GAIN_SIXTEEN)`, `getGain()`, `setDataRate(RATE_ADS1115_8SPS … RATE_ADS1115_860SPS)`, `getDataRate()`, `readADC_SingleEnded(channel)`, `readADC_Differential_0_1()` (also `_0_3`, `_1_3`, `_2_3`), `computeVolts(counts)`, `startADCReading(mux, continuous)`, `conversionComplete()`, `getLastConversionResults()`, `startComparator_SingleEnded(channel, threshold)` |
| `Adafruit_MCP4725`    | `begin(address)`, `setVoltage(value, writeEEPROM)` (0–4095; `true` also saves it as the start-up value, which takes about 25 ms)                                                             |

- A PCF8574 Pin set to 1 is only a weak pull-up (about 100 µA), so it can be read as an input and can't light an LED wired to ground; wire LEDs from the supply to the Pin. INT goes low when an input changes and clears when the Pins are read.
- An MCP23017's RESET must be held HIGH. `setupInterruptPin(pin, CHANGE)` (any change) or `setupInterruptPin(pin, LOW)` (while the Pin is LOW) drives INTA for Pins 0–7 and INTB for 8–15 (or either for all when mirrored); reading the port or `getCapturedInterrupt()` clears it.
- A conversion on the ADS1115 takes 1/rate seconds (8 ms at the default 128 per second). An input clips at the gain's full scale; it can never go above VDD or below GND. `Adafruit_ADS1015` gives 12-bit counts. ADDR to GND, VDD, SDA or SCL gives 0x48, 0x49, 0x4A or 0x4B.
- The MCP4725's OUT can drive a few milliamps. It starts at the value last saved in its EEPROM (0 on a new chip).

The 24LC256 EEPROM has no library: use `Wire` with a two-byte memory address. A write of up to 64 bytes stays inside one 64-byte page, wrapping to its start. For up to 5 ms afterwards the chip is busy and doesn't answer (`endTransmission()` gives 2), so `delay(5)` after each write. While WP is HIGH it ignores writes. Its contents stay through a power cut for the rest of the Run; a new Run starts with every byte 0xFF.

```cpp
Wire.beginTransmission(0x50);
Wire.write(address >> 8);
Wire.write(address & 0xFF);
Wire.write(value);          // or up to 30 more bytes: a page write
Wire.endTransmission();
delay(5);

Wire.beginTransmission(0x50);
Wire.write(address >> 8);
Wire.write(address & 0xFF);
Wire.endTransmission();
Wire.requestFrom(0x50, 1);
byte b = Wire.read();
```

### RH_ASK (433 MHz transmitters and receivers)

```c
#include <RH_ASK.h>
#include <SPI.h>          // the real library needs it; it changes nothing here
RH_ASK driver;            // 2000 bit/s, receive on pin 11, send on pin 12
// RH_ASK driver(speed, rxPin, txPin, pttPin, pttInverted);

byte msg[4] = {'D', 'i', 'n', 'g'};
driver.init();
driver.send(msg, 4);
driver.waitPacketSent();

byte buf[RH_ASK_MAX_MESSAGE_LEN];
byte len = sizeof(buf);
if (driver.recv(buf, &len)) { /* len bytes in buf */ }
```

`RH_ASK` is RadioHead's driver, and works as it does: `send` turns the message into RadioHead's packet (a training preamble, a start symbol, a count, the four header bytes, the message and a CRC, each byte as two 6-bit symbols) and keys it out on the TX Pin at the chosen speed; the transmitter puts that on the air; the receiver copies it to its DATA Pin with noise in between; and the receiving `RH_ASK` decodes edges on its RX Pin, keeping only packets with a good CRC that are addressed to it (or to `RH_BROADCAST_ADDRESS`). So a wrong Pin, another speed, a missing ground or a receiver on 3.3 V make it hear nothing, as on a real bench, and the Diagnoses say which. It has `init`, `send(buffer, length)`, `waitPacketSent`, `available`, `recv(buffer, &length)`, `maxMessageLength` (60), `speed`, `setModeIdle`, `setModeRx`, `setModeTx`, `setThisAddress`, `setHeaderTo`, `setHeaderFrom`, `setHeaderId`, `setHeaderFlags`, `headerTo`, `headerFrom`, `headerId` and `headerFlags`. A 433 MHz pair and a 315 MHz pair don't hear each other; the distance between modules is ignored.

### LoRa (the LoRa radio module)

```c
#include <SPI.h>
#include <LoRa.h>
LoRa.setPins(10, 9, 2);       // NSS, RST, DIO0 (these are the defaults)
if (!LoRa.begin(433E6)) { /* no radio */ }
LoRa.beginPacket();
LoRa.print("hello");
LoRa.endPacket();
int size = LoRa.parsePacket();
while (LoRa.available()) Serial.print((char)LoRa.read());
```

`LoRa` is Sandeep Mistry's library, and like `RF24` it talks to the SX127x chip register by register over the board's SPI Pins, so swapped MISO and MOSI make `begin` false. It has `begin(frequency)`, `end`, `setPins(ss, reset, dio0)`, `beginPacket(implicitHeader)`, `write(byte)` or `write(buffer, size)`, `print` and `println` (as `Serial`'s), `endPacket(async)`, `isTransmitting`, `parsePacket(size)`, `available`, `read`, `peek`, `packetRssi`, `packetSnr`, `rssi`, `idle`, `sleep`, `setFrequency`, `setSpreadingFactor(6–12)`, `getSpreadingFactor`, `setSignalBandwidth(Hz)`, `setCodingRate4(5–8)`, `setSyncWord`, `setPreambleLength`, `setTxPower`, `enableCrc` and `disableCrc`. Two modules hear each other only when their frequency, spreading factor, bandwidth and sync word match; each mismatch has a Diagnosis. A packet takes its real LoRa time on air, and arrives with an RSSI of −40 dBm and an SNR of 9.5 dB.
### RTClib (DS1307 and DS3231 clocks)

```c
#include <Wire.h>
#include <RTClib.h>
RTC_DS1307 rtc;   // or RTC_DS3231

void setup() {
  Serial.begin(9600);
  if (!rtc.begin()) Serial.println("Couldn't find the RTC");
  if (!rtc.isrunning()) rtc.adjust(DateTime(F(__DATE__), F(__TIME__)));
}

void loop() {
  DateTime now = rtc.now();
  Serial.println(now.hour());
  delay(1000);
}
```

A clock starts at the real date and time the Run started (your computer's local time), and counts at the Run's Time scale. With its **Coin cell fitted** Setting on, it keeps that time; without the cell it starts at 1 January 2000 with the DS1307 stopped (`isrunning()` is false) or the DS3231's `lostPower()` true, as a real chip powered up with no battery. Turning its supply off and on during the Run loses the time too when there is no cell. A DS1307 powered from 3.3 V is below 1.25 × its cell and won't answer (`begin()` is false): it needs 5 V.

- `RTC_DS1307` and `RTC_DS3231`: `begin()` (true when the chip answers at 0x68), `now()`, `adjust(DateTime)`, `readSqwPinMode()`, `writeSqwPinMode(mode)`.
- DS1307 only: `isrunning()`, `readnvram(addr)`, `writenvram(addr, value)` (56 bytes), the square wave `DS1307_OFF`, `DS1307_ON`, `DS1307_SquareWave1HZ`, `DS1307_SquareWave4kHz`, `DS1307_SquareWave8kHz`, `DS1307_SquareWave32kHz` on SQW, edge by edge in step with the seconds.
- DS3231 only: `lostPower()`, `getTemperature()` (°C, in quarter degrees, from the part's **Temperature** Stimulus), `setAlarm1(DateTime, mode)` and `setAlarm2(DateTime, mode)` (`DS3231_A1_PerSecond`, `DS3231_A1_Second`, `DS3231_A1_Minute`, `DS3231_A1_Hour`, `DS3231_A1_Date`, `DS3231_A1_Day`; `DS3231_A2_PerMinute`, `DS3231_A2_Minute`, `DS3231_A2_Hour`, `DS3231_A2_Date`, `DS3231_A2_Day`), `getAlarm1()`, `getAlarm2()`, `alarmFired(n)`, `clearAlarm(n)`, `disableAlarm(n)`, `enable32K()`, `disable32K()`, `isEnabled32K()`, and the square waves `DS3231_OFF` (INT/SQW goes LOW when an alarm fires), `DS3231_SquareWave1Hz`, `DS3231_SquareWave1kHz`, `DS3231_SquareWave4kHz` and `DS3231_SquareWave8kHz` on INT/SQW. The 32K Pin is shown but gives no 32 kHz wave.
- `DateTime(y, m, d, hh, mm, ss)`, `DateTime(unixtime)`, `DateTime(F(__DATE__), F(__TIME__))`: `year()`, `month()`, `day()`, `hour()`, `minute()`, `second()`, `dayOfTheWeek()` (0 is Sunday), `twelveHour()`, `isPM()`, `unixtime()`, `secondstime()`, `isValid()`, `timestamp()`. Add or take away a `TimeSpan(seconds)` or `TimeSpan(days, hours, minutes, seconds)` (`days()`, `hours()`, `minutes()`, `seconds()`, `totalseconds()`) with `+` and `-`; two `DateTime`s compare with `<`, `==` and so on.
- `__DATE__` (`"Dec 11 2026"`) and `__TIME__` (`"09:30:00"`) are when the Run started, as if the Program had just been built.

Call methods on a variable, not on a call's result: `DateTime now = rtc.now(); now.hour();` rather than `rtc.now().hour()`.

### TinyGPS++ (NEO-6M GPS)

```c
#include <TinyGPS++.h>
TinyGPSPlus gps;

void loop() {
  while (Serial2.available() > 0) gps.encode(Serial2.read());
  if (gps.location.isUpdated()) {
    Serial.print(gps.location.lat(), 6);
    Serial.print(",");
    Serial.println(gps.location.lng(), 6);
  }
}
```

The NEO-6M sends real NMEA sentences ($GPRMC, $GPVTG, $GPGGA, $GPGSA, $GPGSV, $GPGLL) at 9600 baud once a second, with the UTC date and time from the Run's start. Until its **Satellite fix** Stimulus is on it has no fix: no location, and 0 satellites. Its **Latitude**, **Longitude** and **Satellites** Stimuli set where it is.

`gps.encode(c)` is true when a sentence ends. Each of `location`, `date`, `time`, `satellites`, `hdop`, `altitude`, `speed` and `course` has `isValid()`, `isUpdated()` and `age()` (ms); then `location.lat()`, `location.lng()`, `date.year()`, `date.month()`, `date.day()`, `date.value()`, `time.hour()`, `time.minute()`, `time.second()`, `time.centisecond()`, `time.value()`, `satellites.value()`, `hdop.value()`, `hdop.hdop()`, `altitude.meters()` (also `feet`, `kilometers`, `miles`), `speed.knots()` (also `kmph`, `mph`, `mps`) and `course.deg()`. `gps.charsProcessed()`, `sentencesWithFix()`, `failedChecksum()` and `passedChecksum()` count, and `TinyGPSPlus::distanceBetween(lat1, lng1, lat2, lng2)` (metres), `TinyGPSPlus::courseTo(…)` (degrees) and `TinyGPSPlus::cardinal(degrees)` (`"SSE"`) work.

### MFRC522 (RC522 RFID reader)

```c
#include <SPI.h>
#include <MFRC522.h>
MFRC522 rfid(5, 22);   // SDA (chip select), RST

void setup() {
  SPI.begin();
  rfid.PCD_Init();
}

void loop() {
  if (!rfid.PICC_IsNewCardPresent() || !rfid.PICC_ReadCardSerial()) return;
  for (byte i = 0; i < rfid.uid.size; i++) Serial.print(rfid.uid.uidByte[i], HEX);
  rfid.PICC_HaltA();
}
```

The reader is an SPI part: the library talks to its registers over the board's SPI Pins, so it finds nothing if the SPI wires are wrong. Its **Tag** Stimulus holds up **None**, the white **Card** (UID `93 4A 2C 1B`), the blue **Key fob** (`5A 81 06 D3`) or an **Unknown card** (`27 C4 E8 90`). Each is a MIFARE Classic 1K: 1 KB in 16 sectors of 4 blocks, with key A and key B six `0xFF` bytes, as new. What a Program writes stays on that tag for the rest of the Run.

`PCD_Init()`, `PCD_Reset()`, `PCD_AntennaOn()`, `PCD_AntennaOff()`, `PCD_GetAntennaGain()`, `PCD_SetAntennaGain(g)`, `PCD_PerformSelfTest()`, `PCD_DumpVersionToSerial()`, `PCD_ReadRegister(r)`, `PCD_WriteRegister(r, v)`, `PCD_SoftPowerDown()`, `PCD_SoftPowerUp()`, `PICC_IsNewCardPresent()`, `PICC_ReadCardSerial()`, `uid.size`, `uid.sak`, `uid.uidByte[i]`, `PICC_HaltA()`, `PICC_GetType(sak)`, `PICC_GetTypeName(type)`, `GetStatusCodeName(status)`, `PICC_DumpDetailsToSerial(&(rfid.uid))`, `PICC_DumpToSerial(&(rfid.uid))`, `PCD_Authenticate(MFRC522::PICC_CMD_MF_AUTH_KEY_A, block, &key, &(rfid.uid))` (or `_KEY_B`), `MIFARE_Read(block, buffer, &size)` (an 18-byte buffer), `MIFARE_Write(block, data, 16)` and `PCD_StopCrypto1()`. `MFRC522::MIFARE_Key key;` has `key.keyByte[0…5]`. Status codes are `MFRC522::STATUS_OK`, `STATUS_ERROR`, `STATUS_TIMEOUT` and so on; a cast such as `(MFRC522::StatusCode) x` is allowed.

### RF24 (nRF24L01 radio)

```c
#include <SPI.h>
#include <RF24.h>
RF24 radio(9, 10);   // CE, CSN; the rest of SPI is the board's SPI port
byte address[5] = {'N', 'O', 'D', 'E', '1'};

void setup() {
  radio.begin();                 // false when nothing answers on SPI
  radio.openWritingPipe(address);
  radio.stopListening();
}

void loop() {
  int count = 1;
  bool ok = radio.write(&count, sizeof(count));   // true when the receiver acknowledged it
}
```

The receiver calls `openReadingPipe(1, address)` and `startListening()`, then `if (radio.available()) radio.read(&value, sizeof(value));`. `RF24` also has `isChipConnected`, `setChannel(0–125)` (76 by default), `getChannel`, `setPALevel(RF24_PA_MIN…RF24_PA_MAX)`, `setDataRate(RF24_250KBPS / RF24_1MBPS / RF24_2MBPS)`, `setPayloadSize(1–32)` (32 by default), `getPayloadSize`, `setAddressWidth`, `setRetries(delay, count)`, `setAutoAck`, `setCRCLength`, `enableDynamicPayloads`, `getDynamicPayloadSize`, `closeReadingPipe`, `powerDown`, `powerUp`, `flush_rx`, `flush_tx`, `testRPD`, `failureDetected`. It talks to the chip register by register over SPI, as the real library does. `&count` passes one variable as a buffer, as C does. `begin()` takes 5 ms, a sent payload about half a millisecond and an unanswered one every retry. An `available()` that finds nothing takes 0.1 ms.

Messages go over the Radio link (ADR-0084): a payload reaches every other powered nRF24L01 listening on the same channel and data rate, with a pipe open on the address and the same payload size. Where the radios are on the Bench (or in the Arena) doesn't matter. The **Network monitor** lists every message with its time, sender, receivers and bytes, or why it was lost. **Why isn't it working?** explains a lost message, a CE or CSN pin that isn't the wired one, and a missing 10 µF capacitor across the module's 3.3 V supply.

### SoftwareSerial

`SoftwareSerial mySerial(rx, tx);` then `mySerial.begin(9600)`, `available()`, `read()`, `peek()`, `write(b)`, `print`/`println`, `readString()`, `readStringUntil(c)`, `setTimeout(ms)`, `listen()`, `isListening()`, `overflow()`, `flush()` and `end()`. Its TX and RX are any two pins. It reaches modules with a serial port (the HC-05, the DFPlayer Mini) and other boards' serial ports, as `Serial` does. A 1 kΩ resistor in the line between them is fine.

### DFRobotDFPlayerMini (the DFPlayer Mini MP3 player)

```c
#include <SoftwareSerial.h>
#include <DFRobotDFPlayerMini.h>
SoftwareSerial playerSerial(10, 11);
DFRobotDFPlayerMini player;

void setup() {
  playerSerial.begin(9600);
  if (player.begin(playerSerial)) {   // false with no answer or no card
    player.volume(20);   // 0–30
    player.play(1);      // track 1 on the card
  }
}
```

`begin(serial)` (also `Serial` or `Serial2`) resets the player and waits for it to say it is ready, up to 2 s. Then come `play(n)`, `next`, `previous`, `pause`, `start`, `stop`, `loop(n)`, `enableLoopAll`, `disableLoopAll`, `randomAll`, `playFolder(folder, n)`, `playMp3Folder(n)`, `volume`, `volumeUp`, `volumeDown`, `EQ`, `outputDevice`, `sleep`, `reset`, `setTimeOut(ms)`, the queries `readState`, `readVolume`, `readEQ`, `readFileCounts`, `readCurrentFileNumber`, and `available()` / `readType()` / `read()` for its messages (`DFPlayerPlayFinished`, `DFPlayerCardOnline`, `DFPlayerError` …). Each command is the real 10-byte frame at 9600 baud.

The card holds the app's tunes as tracks 1, 2, 3 …: 1 Twinkle twinkle, 6 a ding-dong, 7 the Westminster chimes. They play as notes on SPK_1 (a speaker goes across SPK_1 and SPK_2), and BUSY is LOW while a track plays. IO_1 and IO_2 to GND skip back and forward.

### HC-05 (Bluetooth serial)

The HC-05 needs no library: it is a serial port at 9600 baud. Wire the board's TX to RXD (through a divider from a 5 V board) and TXD to RX. Two HC-05s with the same pair name, one master and one slave, pass text both ways over the Radio link. A slave with **Pretend phone** on talks to the phone in the Network monitor instead. STATE is HIGH while linked. With EN HIGH at power-up it starts in AT command mode at 38400 baud. It then answers `AT`, `AT+NAME`, `AT+ROLE`, `AT+UART`, `AT+PSWD`, `AT+VERSION`, `AT+ADDR`, `AT+STATE`, `AT+RESET` and `AT+ORGL` with `OK` or the value.
### Adafruit_Fingerprint (optical fingerprint reader, #283)

```c
#include <Adafruit_Fingerprint.h>
#include <SoftwareSerial.h>
SoftwareSerial mySerial(2, 3);   // the reader's TX to D2, its RX to D3
Adafruit_Fingerprint finger = Adafruit_Fingerprint(&mySerial);

void setup() {
  finger.begin(57600);
  if (!finger.verifyPassword()) return;   // no answer: check TX and RX
}

void loop() {
  if (finger.getImage() != FINGERPRINT_OK) return;
  if (finger.image2Tz() != FINGERPRINT_OK) return;
  if (finger.fingerFastSearch() == FINGERPRINT_OK) Serial.println(finger.fingerID);
}
```

The reader speaks the real packet protocol at 57600 baud (`Adafruit_Fingerprint(&Serial1)` works too). `begin(baud)` waits a second for it to start, as the library's own `delay(1000)` does. `verifyPassword`, `getImage`, `image2Tz(slot)`, `createModel`, `storeModel(id)`, `loadModel(id)`, `deleteModel(id)`, `emptyDatabase`, `fingerSearch`, `fingerFastSearch`, `getTemplateCount`, `getParameters` and `LEDcontrol(control, speed, colour, count)` return the `FINGERPRINT_OK`, `FINGERPRINT_NOFINGER`, `FINGERPRINT_NOTFOUND`, `FINGERPRINT_ENROLLMISMATCH` … codes, and `FINGERPRINT_TIMEOUT` when no answer comes within a second (a Diagnosis then names swapped TX and RX). The results are read-only fields: `fingerID`, `confidence`, `templateCount`, `capacity` (127), `status_reg`, `system_id`, `security_level`, `device_addr`, `packet_len` and `baud_rate`. The finger on the glass is the **Finger on the glass** Stimulus: fingers A and B start enrolled as #1 and #2, finger C is a stranger, and what a Program enrols or deletes lasts for the Run.

### I2S (an I2S microphone, #283)

```c
#include <I2S.h>

void setup() {
  I2S.setAllPins(14, 25, -1, -1, 32);   // SCK, WS (FS), SD, SD out, SD in
  I2S.begin(I2S_PHILIPS_MODE, 16000, 32);
}

void loop() {
  long left = I2S.read();    // frames come left, then right
  long right = I2S.read();
}
```

The ESP32 Arduino core's `I2S` object for an I2S microphone such as the INMP441 (ADR-0100): `setSckPin`, `setFsPin`, `setDataPin`, `setDataInPin`, `setDataOutPin`, `setAllPins(sck, fs, sd, outSd, inSd)` (−1 for a Pin not used; the defaults are `PIN_I2S_SCK` 14, `PIN_I2S_FS` 25 and `PIN_I2S_SD_IN` 35), `begin(mode, rate, bits)` (`I2S_PHILIPS_MODE`; 8, 16, 24 or 32 bits; false when a clock Pin isn't a board Pin), `end`, `available`, `read()` (one sample, left and right in turn), `read(buffer, size)`, `write(sample)`, `write(buffer, size)` and `flush`. The INMP441 sends 24-bit samples in 32-bit words, on the slot its L/R Pin picks (GND: left). With BCLK and WS swapped, or no microphone on the data Pin, every sample is 0 and a Diagnosis says why.

### Arduino_OV767X (OV7670 camera module, #283)

```c
#include <Arduino_OV767X.h>
byte pixels[160 * 100];   // a Program's array holds at most 16384 values
int dataPins[8] = {6, 7, 8, 9, 10, 11, 12, 13};   // D0–D7

void setup() {
  Camera.setPins(15, 16, 14, 17, dataPins);   // VSYNC, HREF, PCLK, XCLK, D0–D7
  if (!Camera.begin(QQVGA, GRAYSCALE, 1)) return;   // 160 × 120, 1 frame a second
  Camera.readFrame(pixels);
}
```

Arduino's library for the OV7670 camera (no FIFO), standing in for the ArduCAM-style ones: the `Camera` object sets the camera up over SCCB (I2C at 0x21, on the board's I2C Pins: SIOC and SIOD need pull-ups) and reads each frame from D0–D7, timed by PCLK, HREF and VSYNC. `setPins(vsync, href, pclk, xclk, dataPins)`, `begin(resolution, format, fps)` (`VGA`, `CIF`, `QVGA`, `QCIF`, `QQVGA`; `YUV422`, `RGB444`, `RGB565`, `GRAYSCALE`; false when the camera doesn't answer, or when its Pins aren't on the board Pins given, each with a Diagnosis), `end`, `width`, `height`, `bitsPerPixel`, `bytesPerPixel`, `readFrame(buffer)` (it waits for the next frame), `testPattern`, `noTestPattern`, `setFrameRate`, and `setSaturation`, `setHue`, `setBrightness`, `setContrast`, `setGain`, `autoGain`, `setExposure`, `autoExposure`, `horizontalFlip`, `verticalFlip` (accepted, no effect on the picture). What it sees is the **Picture in front of the camera** Stimulus (ADR-0114). A frame bigger than the buffer is cut to fit: as a Program's array holds at most 16384 values, a 160 × 120 grey frame fills the top 100 rows of `byte pixels[160 * 100]`.

Analog sensors from #283 need no library: the pH board's PO, the TDS board's A, the turbidity sensor's OUT and the MAX4466, MAX9814 and electret microphones are read with `analogRead`; the anemometer, the rain gauge and the Geiger counter's pulses are counted with `attachInterrupt`; the wind vane is a divider with a 10 kΩ resistor to 5 V on an analog Pin.
### ModbusMaster and ModbusRTUSlave (RS-485 with a MAX485, #286)

```c
#include <ModbusMaster.h>
ModbusMaster node;
void preTransmission() { digitalWrite(4, HIGH); }   // DE and RE
void postTransmission() { digitalWrite(4, LOW); }

void setup() {
  pinMode(4, OUTPUT);
  Serial1.begin(9600);
  node.begin(1, Serial1);                 // slave 1, on any serial port or a SoftwareSerial
  node.preTransmission(preTransmission);
  node.postTransmission(postTransmission);
}
void loop() {
  if (node.readHoldingRegisters(0, 2) == node.ku8MBSuccess) Serial.println(node.getResponseBuffer(0));
}
```

4-20ma's `ModbusMaster`: `begin(slave, serial)`, `preTransmission(fn)` and `postTransmission(fn)` (a `void f()` the library calls before and after each request, to switch the module's DE and RE), `readCoils`, `readHoldingRegisters`, `readInputRegisters`, `writeSingleCoil`, `writeSingleRegister`, `writeMultipleRegisters` (after `setTransmitBuffer(i, value)`), `getResponseBuffer(i)`, `clearResponseBuffer` and `clearTransmitBuffer`. Each request returns `node.ku8MBSuccess` (0) or an error: `ku8MBResponseTimedOut` (0xE2) after 2 s with no reply, `ku8MBInvalidCRC`, `ku8MBInvalidSlaveID`, `ku8MBInvalidFunction`, or the slave's exception code. CMB27's `ModbusRTUSlave modbus(Serial, dePin)` answers requests: `configureCoils(array, n)`, `configureHoldingRegisters(array, n)`, `configureInputRegisters(array, n)`, `begin(id, baud)` (it starts the port) and `poll()` in `loop`; the arrays are the Program's own, so the master reads and writes them. The MAX485 module is the `rs485Transceiver` of ADR-0100: its driver is on only while DE is HIGH, and A/B swapped or no termination are Diagnoses.

### mcp_can (MCP2515 CAN module, #286)

```c
#include <mcp_can.h>
#include <SPI.h>
MCP_CAN CAN0(10);                         // CS
byte data[2] = {1, 2};
long unsigned int rxId; unsigned char len; unsigned char buf[8];

void setup() {
  CAN0.begin(MCP_ANY, CAN_500KBPS, MCP_8MHZ);   // CAN_OK or CAN_FAILINIT
  CAN0.setMode(MCP_NORMAL);              // begin leaves it in loopback, as the library does
  pinMode(2, INPUT);                      // the module's INT
}
void loop() {
  CAN0.sendMsgBuf(0x100, 0, 2, data);     // CAN_OK, or CAN_SENDMSGTIMEOUT with no ACK
  if (!digitalRead(2)) CAN0.readMsgBuf(&rxId, &len, buf);
}
```

coryjfowler's `MCP_CAN`: `begin(idMode, speed, clock)` with `MCP_ANY`/`MCP_STD`/`MCP_EXT`/`MCP_STDEXT`, `CAN_4K096BPS` … `CAN_1000KBPS` and `MCP_8MHZ`/`MCP_16MHZ`/`MCP_20MHZ` (the module's **Crystal** Setting must match), `setMode(MCP_NORMAL | MCP_LOOPBACK | MCP_LISTENONLY | MCP_SLEEP)`, `init_Mask(n, ext, value)`, `init_Filt(n, ext, value)`, `sendMsgBuf(id, ext, len, buf)` or `sendMsgBuf(id, len, buf)` (bit 31 of the ID marks an extended frame, bit 30 a remote one), `checkReceive()` (`CAN_MSGAVAIL` or `CAN_NOMSG`), `readMsgBuf(&id, &len, buf)` (the ID carries the same flags), `checkError`, `getError`, `errorCountTX`, `errorCountRX`, `enOneShotTX` and `disOneShotTX`. The library reaches the chip through its registers over SPI (the module is simulated register by register), so a miswired SPI line is a bus Diagnosis and a lone node, a missing terminator, swapped CANH/CANL or a bit-rate mismatch are CAN Diagnoses (ADR-0100). `out`-parameters may come first (`readMsgBuf`).

### Ethernet (W5500 module, #286)

```c
#include <SPI.h>
#include <Ethernet.h>
byte mac[] = {0xDE, 0xAD, 0xBE, 0xEF, 0xFE, 0xED};
EthernetClient client;

void setup() {
  Ethernet.init(10);                      // CS
  if (Ethernet.begin(mac) == 0) { /* hardwareStatus(), linkStatus() say why */ }
  Serial.println(Ethernet.localIP());
  if (client.connect("192.168.4.1", 80)) {
    client.println("GET /temperature HTTP/1.1");
    client.println();
  }
}
void loop() { while (client.available()) Serial.write(client.read()); }
```

`Ethernet.init(cs)`, `Ethernet.begin(mac[, timeoutMs])` (DHCP on the pretend network takes about a second; 0 with no module, or while the module's **Cable** Stimulus is unplugged, once the timeout passes), `localIP()` (a String), `hardwareStatus()` (`EthernetW5500` or `EthernetNoHardware`), `linkStatus()` (`LinkON`, `LinkOFF`) and `maintain()`. `EthernetClient`: `connect(host, port)`, `print`/`println`/`write` (a whole HTTP request goes to the pretend server, ADR-0064, and shows in the Network monitor), `available`, `read`, `peek`, `readString`, `readStringUntil`, `connected` and `stop`. On a Wi-Fi board, `HTTPClient` also works once a W5500 has an address. Only HTTP to the pretend server is supported, not other protocols or `IPAddress` objects.

### Adafruit_PN532 (PN532 NFC module, #286)

```c
#include <Wire.h>
#include <Adafruit_PN532.h>
Adafruit_PN532 nfc(2, 3);                 // IRQ, RESET: I2C. nfc(SS) is hardware SPI; nfc(SCK, MISO, MOSI, SS) any Pins.

void setup() {
  nfc.begin();
  if (!nfc.getFirmwareVersion()) Serial.println("no PN532");
  nfc.SAMConfig();
}
void loop() {
  uint8_t uid[7]; uint8_t uidLength;
  if (nfc.readPassiveTargetID(PN532_MIFARE_ISO14443A, uid, &uidLength)) { /* … */ }
}
```

`begin`, `getFirmwareVersion` (0x32010607: PN532 v1.6), `SAMConfig`, `setPassiveActivationRetries`, `readPassiveTargetID(type, uid, &uidLength[, timeoutMs])` (waits for a tag, or the timeout), `mifareclassic_AuthenticateBlock(uid, uidLength, block, keyNumber, key)`, `mifareclassic_ReadDataBlock(block, data)` and `mifareclassic_WriteDataBlock(block, data)`. The module answers only on the interface its **Interface** Setting (its two switches) chooses; wired for another, it is a Diagnosis. The tags are the RC522's (the **Tag** Stimulus). The UART (HSU) constructor isn't in the subset; Python's `PN532_UART` is.

### rdm6300 (RDM6300 125 kHz reader, #286)

```c
#include <rdm6300.h>
Rdm6300 rdm6300;
void setup() { rdm6300.begin(4); }        // the Pin the reader's TX is on
void loop() {
  unsigned long id = rdm6300.get_new_tag_id();   // once per tag
  if (id) Serial.println(id, HEX);
}
```

arduino12's `Rdm6300`: `begin(rxPin)` (a SoftwareSerial at 9600 baud on that Pin), `update`, `get_new_tag_id`, `get_tag_id` (0 once no frame has come for 0.3 s) and `is_tag_near`. The ID is the last four of the tag's five bytes. Each frame is checked (STX, ten hex digits, the XOR checksum, ETX).

### TEA5767Radio and TEA5767N (TEA5767 FM radio, #286)

```c
#include <Wire.h>
#include <TEA5767N.h>
TEA5767N radio;
void setup() {
  radio.selectFrequency(93.2);
  Serial.println(radio.readFrequencyInMHz());
  Serial.println(radio.getSignalLevel());   // 0–15
}
```

simonmonk's `TEA5767Radio` (`setFrequency(mhz)`) and mroger's `TEA5767N`: `selectFrequency`, `selectFrequencyMuting`, `readFrequencyInMHz`, `getSignalLevel`, `isStereo`, `isReady`, `isBandLimitReached`, `mute`, `turnTheSoundBackOn`, `setStereoReception`, `setMonoReception`, `setStandByOn`/`Off`, `setSearchUp`/`Down`, `setSearchLow`/`Mid`/`HighStopLevel`, `searchNext` and `searchNextMuting` (true at the end of the band). The pretend band has five stations (88.6, 93.2, 97.4, 101.1 and 105.8 MHz); between them there is only noise. No sound comes out.

### The SIM800L GSM modem (#286)

There is no library: a Program sends AT commands on a serial port at 9600 baud (`Serial1.println("AT+CMGF=1")`). The modem answers `AT`, `ATI`, `ATE0`/`ATE1`, `AT+CSQ`, `AT+CREG?`, `AT+CPIN?`, `AT+CCID`, `AT+COPS?`, `AT+CBC`, `AT+CFUN`, `AT+CMGF`, `AT+CSCS`, `AT+CSMP`, `AT+CNMI`, `AT+CMGS` (then the text and Ctrl+Z, byte 26: it goes to the pretend **Phone**), `AT+CMGR`, `AT+CMGL`, `AT+CMGD`, `ATD` (the phone rings), `ATH`, `ATA`, `AT+SAPBR` and `AT+HTTPINIT`/`HTTPPARA`/`HTTPDATA`/`HTTPACTION`/`HTTPREAD`/`HTTPTERM` (the pretend server). It registers about 3 s after power-up when its **Signal** Stimulus is 3 or more. Texts from the Phone arrive as `+CMTI` (or `+CMT` after `AT+CNMI=2,2`) with a pulse on RING. Each transmission draws 2 A from VCC; if VCC falls below 3.4 V, it says `UNDER-VOLTAGE POWER DOWN` and starts again (a Diagnosis).

## Built-in constants

| Name                          | Value                      |
| ----------------------------- | -------------------------- |
| `HIGH`, `LOW`                 | 1, 0                       |
| `INPUT`, `OUTPUT`, `INPUT_PULLUP` | 0, 1, 2                |
| `LED_BUILTIN`                 | 13                         |
| `A0` … `A5`                   | 14 … 19                    |
| `DEC`, `HEX`, `OCT`, `BIN`    | 10, 16, 8, 2               |
| `PI`                          | 3.14159…                   |
| `CHANGE`, `FALLING`, `RISING` | 1, 2, 3 (interrupt modes)  |
| `LSBFIRST`, `MSBFIRST`        | 0, 1 (`shiftOut`, `shiftIn`) |
| `NOT_AN_INTERRUPT`            | -1                         |
| `LSBFIRST`, `MSBFIRST`        | 0, 1 (for `shiftOut` and `shiftIn`) |
| `true`, `false`               | 1, 0                       |

You can't use these names for your own variables.

## Time

The Board runs on simulated time, the same clock as the rest of the Circuit. It never uses your computer's clock.

- Each statement and each function call takes 1 microsecond of simulated time.
- `delay(500)` moves simulated time on by 500 milliseconds. The rest of the Circuit carries on while the program waits.
- `millis()` and `micros()` read simulated time.
- A `loop()` with no `delay` still works. The program runs a batch of instructions (1,000 by default), then lets the rest of the Circuit catch up, then carries on. Simulated time keeps moving, so the Run never freezes.

## Serial

`Serial.begin(9600)` starts the serial port at 9600 baud. `Serial.print(x)` sends `x` as text. `Serial.println(x)` does the same and then starts a new line. `Serial.println()` on its own just starts a new line.

| You print                      | You see                                              |
| ------------------------------ | ---------------------------------------------------- |
| a whole number                 | it in decimal: `-42`                                 |
| `Serial.print(255, HEX)`       | `FF` (also `BIN` → `11111111`, `OCT` → `377`, `DEC`) |
| `Serial.print(-1, HEX)`        | `FFFFFFFF` (negative numbers in other bases use 32 bits) |
| a `float`                      | 2 decimal places: `3.14`                             |
| `Serial.print(3.14159, 4)`     | `3.1416` (the second number is the decimal places)   |
| a `bool`                       | `1` or `0`                                           |
| a `char`                       | the letter: `A`                                      |
| `"text"` or `F("text")`        | the text                                             |

Very large `float`s print as `ovf`. Infinity prints as `inf`, and "not a number" as `nan`.

`Serial.write(b)` sends one byte as it is; `Serial.write("text")` sends text.

### Reading serial input

Text typed in the Serial monitor's box (press **Send**) arrives on the board's `Serial` port, with a newline unless you untick **Add a newline**.

| Method                          | What it does                                                               |
| ------------------------------- | -------------------------------------------------------------------------- |
| `Serial.available()`            | how many bytes are waiting (up to 64; more are lost)                       |
| `Serial.read()`, `Serial.peek()`| the next byte, or −1 if there is none (`peek` leaves it there)              |
| `Serial.readString()`           | everything that arrives until nothing comes for the timeout                |
| `Serial.readStringUntil('\n')`  | the text up to (not including) the character                               |
| `Serial.parseInt()`, `Serial.parseFloat()` | the next number in the input                                    |
| `Serial.setTimeout(ms)`         | how long the reads above wait (1000 ms at first)                           |

### Serial between boards

Wire one board's TX pin to the other board's RX pin, and join their grounds. Both boards must use the same speed in `Serial.begin`. Each byte takes 10 bits' time to arrive, as on a real wire. Bytes don't arrive if TX is wired to TX, there is no common ground, the speeds differ, or the receiver can't read the sender's voltage: **Why isn't it working?** says which. A 5 V board's TX into a 3.3 V board's RX damages the pin.

The ESP32-style board also has `Serial2` on its TX2 and RX2 pins.

`Serial` also leaves on the board's send pin (D1 on the Nano-style, Uno-style and Mega-style boards; TX0 on the ESP32 DevKit-style board; TX on the NodeMCU-style board) one bit at a time: a start bit (low), 8 data bits and a stop bit (high). So bytes still arrive when TX reaches RX through a level shifter rather than a Wire.

On the Pico-style and Blue Pill-style boards, `Serial` is the USB link to the Serial Monitor only.

A board with no USB of its own (or a bare chip) can still reach the Serial monitor through a USB-serial module (CH340 or FT232): its RXD to the board's TX and its TXD to the board's RX, with a common ground. The module's baud rate Setting must match `Serial.begin`. Pick the module in the Serial monitor to read and type.

Bytes also arrive in `Serial` from the Serial Monitor's input box, from a Python board's UART wired to this board's RX, or over a USB link from a Single-board computer (#178). On the Mega-style board, the USB socket is `Serial` too.

## Errors

**Before the Run** you get an error with a line number if the code has a mistake. For example a missing `;`, a name that isn't declared, the wrong number of values passed to a function, or a feature from the list below.

**During the Run**, these stop the program and show the line:

- dividing a whole number by zero (also `map` with `fromLow` equal to `fromHigh`)
- an array index outside the array
- calls nested more than 64 deep
- a pin number the Board doesn't have
- making an input-only pin an output

## Not supported

These parts of C and C++ are not in the subset. Using them gives an error that names the feature and the line.

| Feature                                               | What to do instead                                                      |
| ----------------------------------------------------- | ----------------------------------------------------------------------- |
| Pointers (`int *p`, `&x`, `*p`, `->`)                 | Use the variable itself, or an array and an index. (`&x` is allowed only as a library out-parameter, such as `getRawData(&r, &g, &b, &c)`.) |
| References (`int &x`)                                 | Return a value, or use a global variable.                               |
| `struct`, `class`, `union` of your own                | Use separate variables, or one array for each field.                    |
| `enum`                                                | Use `const int` values or `#define`.                                    |
| `typedef`, templates                                  | Write the type out in full.                                             |
| `#include` of anything but a Built-in library or a file of the Program | Use a Built-in library, the built-in functions, or add the file. |
| Arrays of library objects, or passing one to a function | Declare each object (`Servo left; Servo right;`) and use it directly. |
| Other `#` lines (`#ifdef`, `#if`, `#pragma` other than `#pragma once`, `#undef`) | Remove them.                       |
| Macros with parameters (`#define SQ(x) …`)            | Write a function.                                                       |
| `char` arrays made from a string (`char s[] = "hi"`), `char *` you change, `strcpy` and the other C string functions | Use `String`, or list the characters: `{'h', 'i'}`. |
| `new`, `delete`, `malloc`, `free`                     | Use a fixed-size array.                                                 |
| `goto`                                                | Use a loop with `break` or `continue`.                                  |
| Arrays with three or more dimensions (`int cube[3][3][3]`) | Use a 2-D or 1-D array: `cube[x * 9 + y * 3 + z]`.                |
| Passing a 2-D array to your own function              | Make it a global, or pass a 1-D array.                                  |
| The chip's own interrupt vectors (`ISR`, `sei`, `cli`) | Use `attachInterrupt`, `noInterrupts` and `interrupts`.               |
| `Serial.readBytes`, `readBytesUntil`, `find`, `findUntil` | Use `Serial.read`, `readStringUntil` or `parseInt`.                 |
| `long long`, `uint64_t`                               | Use `long` or `unsigned long`.                                          |

Other things that are not there: other built-in functions (such as `analogReference` and `pulseInLong`), default parameter values, functions with the same name but different parameters, and `case` labels inside nested blocks of a `switch`.

## How this differs from a real Uno

- Local variables start at 0. On a real Uno they start with whatever was in memory.
- Each statement takes the same time (1 µs). A real Uno's timing depends on the instructions the compiler makes.
- There is no limit of 2 KB of memory. Each array can have up to 16,384 elements, and all global variables together can use up to 64 KB.
- `micros()` counts in steps of 1 µs, not 4 µs.

## Taking a Program to a real board

**Copy** and **Download** in the Code panel give the Program as an `.ino` file for the Arduino IDE (#190). In a Program of several files they give the file shown in the editor: `main.cpp` as the `.ino` file, any other file under its own name, to put beside it in the sketch's folder. A comment at the top lists each Pin the Program names (by number, `LED_BUILTIN`, `A0`, a `#define`, or a global variable set to a number) and what it is wired to on the Bench, for example `// D13 -> LED Anode (long leg) (through 220 Ω)`. Below it, the Program is copied as it is. The file is named after the open named save, made safe for every operating system and for the Arduino IDE.

A few things the subset accepts would stop the Arduino IDE. Each gets a `// Warning:` comment at the end of its line:

- **A name C++ or Arduino already uses.** The subset lets a variable or function be called `and`, `or`, `not`, `this`, `public`, `try` or another C++ word, or a name the Arduino core defines, such as `HALF_PI`, `TWO_PI`, `bitRead`, `round`, `log`, `floor` or the binary constants `B0` to `B11111111`. Rename it.
- **Global variables bigger than the board's memory.** The subset allows 64 KB; an Uno has 2 KB, and the IDE refuses a sketch whose globals don't fit. The warning is on the line where they go over.
- **A variable given a value directly under a `case`, with another `case` after it.** C++ won't let the `switch` jump past it. Put that `case`'s statements in `{ }`.

The differences in behaviour listed under "How this differs from a real Uno" compile on a real board, so they get no warning.
