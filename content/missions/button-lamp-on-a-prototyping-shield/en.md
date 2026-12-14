<!-- Mission 177. Words only: the circuit and checks are in button-lamp-on-a-prototyping-shield.json. -->

## title

Button lamp on a prototyping shield

## summary

A prototyping shield stacks on the Uno-style board and passes every pin up to its own sockets. Wire a lamp and a button to those sockets, and light the lamp while the button is held.

## complete

The lamp lights while you hold the button. The shield’s long stacking pins join each of its sockets to the board Pin under it, so a Wire in the shield’s **13** socket is on pin 13, with no Wire to the board at all.

## step:add-lamp

A **prototyping shield** is stacked on the **Uno-style board**. The Wires from pins **2** and **13** go into the shield’s sockets, not the board’s: the board’s header is underneath. Select the board to read its Program.

Add the lamp: a **330 Ω resistor** from the strip wired to pin **13** to a **green LED**, its short leg on the **−** rail.

## step:add-button

Add a **push button** from the strip wired to pin **2** to the **−** rail. The Program turns on pin 2’s own pull-up resistor, so pin 2 reads HIGH until the button joins it to ground.

## step:press-it

Press **Run**, then hold the button. The lamp lights, and the **Serial monitor** says **Pressed**.

## tip:press-it

Press **Run** and hold the button.

## hint:needs-lamp

Drag a **green LED** and a **resistor** from the **Parts** drawer.

## hint:lamp-not-wired

The resistor and the LED go in a row from the strip wired to pin **13** to the **−** rail, the LED’s short leg (the cathode) to −.

## hint:needs-button

Drag a **push button** from the **Parts** drawer.

## hint:button-not-wired

One side of the button goes in the strip wired to pin **2**, the other on the **−** rail.

## hint:lamp-dark

The lamp is dark. Hold the button while the Program Runs, and check the LED’s long leg faces the resistor.

## hint:not-pressed

The Program hasn’t seen the button. Check it joins pin **2** to the **−** rail, and hold it while it Runs.

## deeper:stacking-header

A Shield’s **stacking header** has long pins underneath and sockets on top. The pins push into the board’s sockets, so every socket on top is joined to the board Pin below it, and you can stack another Shield on top.

## deeper:proto-area

The shield also has a small breadboard and rows of **Pads** to solder parts to. Once a build works on a breadboard, you can solder it onto the Pads, so it stays on the board for good and nothing falls out.
