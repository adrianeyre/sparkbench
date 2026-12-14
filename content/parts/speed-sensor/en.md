<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

This **speed sensor** is a slotted optical sensor with a 20-slot encoder wheel. An infrared LED shines across the slot to a phototransistor, and an LM393 comparator turns it into a clean digital signal. As the wheel turns, **OUT** goes high while a vane blocks the light and low while a slot lets it through.

The board has three pins: VCC, GND and OUT, and runs from 4.5 V to 5.5 V. The wheel gives **20 pulses each turn**, so a board that counts them (best with an interrupt) works out the speed: pulses in one second ÷ 20 × 60 gives revolutions per minute.

It suits measuring a robot's wheel speed and distance, fan speed and tachometers.
