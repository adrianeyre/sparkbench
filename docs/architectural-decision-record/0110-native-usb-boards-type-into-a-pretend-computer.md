---
status: accepted
---

# Native-USB boards type into a pretend computer; boards with no USB need an adapter

Some boards in #279 use USB in ways the Serial monitor can't show. The Pro Micro-, Due- and Digispark-style boards can be a USB keyboard and mouse. The Pro Mini-style board has no USB at all.

- **Keyboard and mouse.** `Keyboard`, `Mouse` and `DigiKeyboard` (C, the real libraries' calls) send `keyboard` and `mouse` messages from the board, like serial text. The Run output keeps what each board typed, with backspace applied, and where it moved the pointer. A **Computer** panel shows this in a read-only text box, one for each board. The text box is a polite live region and every word in it is translated. Ctrl, Alt or GUI shortcuts type nothing, because no real program is listening. Step checks read the text with `typedContains`. A board without native USB (`usbHid` in its profile) refuses these headers, as with Wi-Fi.
- **No USB.** A profile with `noUsb` sends nothing to the Serial monitor by itself. A **USB-serial adapter** is a Catalogue entry with its own `serial` port on its digital block. Bytes on its RXD pin go to the Serial monitor, from the adapter itself. Text typed into the monitor for the adapter comes out on its TXD pin. The UART Diagnoses (TX to TX, no common ground, 5 V into 3.3 V) treat the adapter as one end of a link. A new Diagnosis, `noUsbNeedsAdapter`, names the missing adapter.
- **DAC pins.** A pin with `dac` in its profile sets a steady level (`dac:<fraction>`) from `analogWrite`, not PWM. The level is a fraction of the logic supply. The Due-style board's 1/6–5/6 range and the XIAO-style board's full range come from data, not code.

Considered: a separate "USB device" simulator with descriptors and HID reports. That is closer to real USB, but nobody can see it. It needs a full USB stack in the worker for no extra learning.

## Consequences

- The Serial monitor can send to an adapter, and never to a board with `noUsb`.
- A future USB device (a MIDI board, a drive) adds a message type and a panel in the same way.
