---
status: accepted
---

# The C subset has Arduino `String`s, held as handles

Amends [ADR-0008](0008-microcontroller-c-subset-interpreter.md) and [ADR-0062](0062-built-in-libraries-in-the-c-subset.md). Serial input, screens and Wi-Fi all deal in text: `Serial.readStringUntil('\n')`, `display.println(name)`, `http.POST("t=" + String(t))` and `http.getString()`. Real Arduino code uses the `String` class for this, so the subset now has it, with `+` and `+=`, `==` and `!=`, `String(x)` and `String(x, HEX)`, and the everyday methods (`length`, `indexOf`, `substring`, `toInt`, `toFloat`, `trim`, `replace` …). `const char *` is accepted and means the same as a read-only `String`, so `const char *ssid = "Bench";` works. `char` arrays and the C string functions stay out.

## Considered options

- **`char` arrays and `<string.h>`.** Rejected: they need pointers, which the subset leaves out (ADR-0008), and they are the classic beginner's trap.
- **Text as a new kind of value on the machine's stack.** Rejected: every instruction would have to know about it. A handle is just a number.

## How it is built

- A `String` value is a handle on the machine's number stack. 0 is the empty String, a string literal in the Program is its index plus 1, and Strings made while running get handles from 2^40 up, in a table on the machine.
- New instructions make (`SLIT`, `TOSTR`), join (`STRCAT`), compare (`STREQ`) and call methods on (`STRFN`) Strings; host calls take Strings as text and may return one.
- Strings made while running are collected: once the table holds 4,096 or more, the end of each slice keeps only those whose handles are still on the stack or in a variable (a conservative scan). A String can be up to 8,192 characters; longer is cut.
- `print`, `println` and `write` work the same on `Serial`, `Serial2` and a screen object: each compiles to one instruction with the target, so a screen prints exactly as the Serial monitor does.
- The methods follow the Arduino core's `WString` (`src/sim/mcu/strings.ts`): `charAt` past the end gives 0, `toInt` reads a leading number and gives 0 for none, and the changing methods (`trim`, `toUpperCase`, `replace` …) change the variable and give nothing back.
