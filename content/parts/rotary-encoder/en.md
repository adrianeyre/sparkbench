<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **rotary encoder** is a knob that turns round and round with no end stop. It clicks as it turns. Each click is one **detent**.

Inside are two switch contacts. As you turn one click, the CLK and DT Pins go LOW and back HIGH, one just before the other. Which one changes first tells the Program which way you turned. This is called a **quadrature** signal. The board has 10 kΩ pull-ups on CLK and DT, so wire + and GND too.

Press the knob down and the SW Pin is joined to GND. SW has no pull-up, so use INPUT_PULLUP.

On the Bench, drag the knob or scroll over it during a Run to turn it one click at a time. The Encoder library counts four steps for each click.
