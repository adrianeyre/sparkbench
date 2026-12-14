<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Eine **Platine im Black-Pill-Stil** ist ein schnelles 3,3-V-Board rund um den STM32F411, einen ARM-Cortex-M4-Chip mit 100 MHz. Sie sieht aus wie die Platine im Blue-Pill-Stil, hat aber eine USB-C-Buchse, mehr Speicher und eine Benutzertaste mit der Aufschrift KEY.

Ihre Pins sind nach Port benannt, etwa PA0 und PB7. Pins mit FT vertragen 5 V; die anderen nicht. Ihre blaue LED an PC13 leuchtet, wenn der Pin auf LOW ist, und ihre Taste KEY ist mit PA0 verbunden.

Sie läuft mit C oder MicroPython, wo die Pins etwa „C13“ oder „A0“ heißen.
