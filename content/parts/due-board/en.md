<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **Due-style board** is a big, fast board built around the SAM3X8E, a 32-bit ARM chip running at 84 MHz. It has the same pin layout as the Mega-style board, but it works at **3.3 V**: a 5 V signal on a pin damages it.

It has 12 analog inputs, A0 to A11, and two **DAC** pins, DAC0 and DAC1. A DAC (digital-to-analog converter) gives a true, steady voltage, not a PWM pulse: analogWrite on a DAC pin sets a level between about 0.55 V and 2.75 V.

Its native USB port lets it act as a keyboard or mouse. Power it from USB or with 7–12 V on VIN.
