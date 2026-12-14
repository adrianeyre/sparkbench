---
status: accepted
---

# Microcontroller chips carry their own Program

Bare chips such as the ATmega328P and ATtiny85 are bought and built onto breadboards. A Microcontroller chip is a Component that carries its own Program, edited as a Microcontroller board's is, and runs on the same interpreter. It has no regulator, USB or reset circuit of its own, so these have to be wired. Its clock is a Setting (internal 8 MHz or external crystal): with an external clock and no crystal and capacitors across its clock Pins, it doesn't run, and a Diagnosis says why. Loading a Program over ISP from another board isn't simulated; it can be a later addition without changing the save format.
