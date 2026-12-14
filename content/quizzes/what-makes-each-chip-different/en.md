## title

What makes each chip different?

## summary

Counters and decoders that look alike can act in different ways. Work out each output on 5 V.

## question:cd4017-reset

A CD4017 on 5 V has its Reset pin (15) held high. What is the voltage at Q0, pin 3?

## explain:cd4017-reset

A CD4017 has ten outputs, and only one is high at a time. Reset sends it back to 0, so Q0 is the high one: about 5 V.

## question:cd4040-reset

A CD4040 on 5 V has its Reset pin (11) held high. A 10 kΩ resistor joins + to Q1, pin 9. What is the voltage across the resistor?

## explain:cd4040-reset

A CD4040 counts in binary, not one output at a time. Reset makes the count 0, and 0 in binary has every bit low. So Q1 is at 0 V, and the resistor has the whole 5 V across it.

## question:cd4060-oscillator

A CD4060 on 5 V has its own clock. Its φI pin (11) and its Reset pin (12) are both low. What is the voltage at φO̅, pin 10?

## explain:cd4060-oscillator

The CD4060’s clock starts with a gate that flips φI. φI is low, so φO̅ is high: about 5 V. A resistor and a capacitor from here back to φI make it swing on its own.

## question:hc161-load

A 74HC161 on 5 V has a clock on pin 2. Its load pin (9) is held low and its D inputs are all high. What is the voltage at Q3, pin 11?

## explain:hc161-load

The 74HC161 can load a number. With load low, each clock tick copies the D inputs to the outputs instead of counting. They are all high, so Q3 is about 5 V.

## question:cd4511-six

A CD4511 on 5 V shows the number 6 on a display. A 10 kΩ resistor joins + to its segment a output, pin 13. What is the voltage across the resistor?

## explain:cd4511-six

The CD4511 draws 6 without the top bar, segment a. That bar is its “tail”. So pin 13 is low, at 0 V, and the resistor has the whole 5 V across it.

## question:hc4511-six

A 74HC4511 on 5 V shows the number 6. Its segment a output, pin 13, lights an LED through 470 Ω. What is the voltage at pin 13?

## explain:hc4511-six

The 74HC4511 draws 6 with the top bar, so segment a is on. Pin 13 is high. The LED current pulls it down only a little: about 4.7 V.
