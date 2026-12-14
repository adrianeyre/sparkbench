---
status: accepted
---

# A USB link is one Wire between two boards' USB Pins

Extends [ADR-0063](0063-buses-simulated-message-by-message.md) and [ADR-0065](0065-generic-board-family-and-boards-on-the-bench.md). A Pi-style single-board computer commonly drives a Microcontroller board over a USB cable: `serial.Serial('/dev/ttyACM0', 9600).write(b'F')` on the Pi arrives at the Mega's `Serial.read()`, and the same cable powers the Mega. We need a model for that cable (#178).

Each board that has a USB socket gets one Pin for it, `USB`, joined inside the board to its 5 V rail (`BoardProfile.usb`: the Pin and the serial port it carries). A Wire from one board's `USB` Pin to another's is a USB link:

- **Power.** The Wire joins the two boards' 5 V rails, so the board at the other end is powered over it. Both rails are ideal 5 V sources with small series resistances, so joining them is harmless.
- **Serial.** Each board's block lists its USB port as a serial link whose TX and RX are both the `USB` Pin's Net (`usb: true`). Bytes written to that port reach every other board's USB port on the same Net, after 1 ms, whatever the baud rate. A USB link never talks to a GPIO UART, and needs no common-ground Wire: the cable carries its own ground.
- **Ports.** On the Pi-style board the USB port is `/dev/ttyACM0` (also opened as `/dev/ttyUSB0`); its GPIO UART on GPIO 14/15 is `/dev/serial0` (also `/dev/ttyS0`, `/dev/ttyAMA0`). On the Mega-style board, as through the real board's USB-to-serial chip, the USB port is `Serial`, the same port as D0/D1, so `Serial.print` goes out on both.

The Wire is an ordinary Wire in the save format, so the save format does not change. Bench boards (`mount: 'bench'`, as the Robot chassis has, ADR-0072) are placed on the Bench with the existing `{ type: 'bench' }` placement, and Wires plug onto their header Pins with the existing Pin connection point.

## Considered options

- **A separate "USB cable" Component with two plugs.** Rejected for now: it needs its own geometry, placement and save-format entry, and a Wire already says "these two things are joined". A cable model can replace the Wire later without changing the simulation.
- **Two Wires (5 V and serial) per link.** Rejected: a real USB cable is one thing to plug in, and splitting it invites half-made links.
- **Bit-level USB.** Rejected for the same reasons as bit-level UART in ADR-0063.

## Consequences

- A USB link does not check data direction or enumeration; any two USB Pins joined talk.
- A Wire from a USB Pin to a breadboard Hole puts the board's 5 V there, which is useful (it is what a USB breakout does) and needs no extra rule.
- The board-supply pre-Run warning no longer applies to boards: they power themselves from USB.
