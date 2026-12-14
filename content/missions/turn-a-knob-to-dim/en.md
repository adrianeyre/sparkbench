<!-- Mission 287. Words only: the circuit and checks are in turn-a-knob-to-dim.json. -->

## title

Turn a knob to dim

## summary

A rotary encoder turns round and round with a click at each step. A board counts the clicks and dims an LED.

## complete

You turned the knob three clicks and the board counted 3. A rotary encoder sends two pulse signals, CLK and DT. The order they change in tells the board which way you turned, and each click is one count.

## step:add-encoder

A **microcontroller** board with a yellow LED is on the board. Add a **rotary encoder**. Wire its CLK, DT and SW Pins to the board’s pins 2, 3 and 4. Wire its **+** Pin to the board’s 5V Pin, and its GND Pin to the black wire.

## step:turn-knob

Press **Run** and open the **Serial monitor**. Turn the knob three clicks. The board prints “Brightness: 3” and the LED glows brighter.

## tip:turn-knob

Press **Run**. Open the **Serial monitor**. Turn the knob three clicks.

## hint:needs-encoder

Drag a **rotary encoder** from the **Parts** drawer onto the bench.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:clk-not-on-pin

The encoder’s CLK must join the board’s pin 2.

## hint:dt-not-on-pin

The encoder’s DT must join the board’s pin 3.

## hint:sw-not-on-pin

The encoder’s SW must join the board’s pin 4.

## hint:vcc-not-on-5v

The encoder’s + Pin must join the board’s 5V Pin.

## hint:gnd-not-to-minus

The encoder’s GND Pin must join the black wire.

## hint:turn-not-seen

The board has not counted three clicks. Press **Run**, then select the encoder and turn the knob. Check the five wires.

## deeper:quadrature

The encoder has two switches inside that open and close a quarter-turn apart. Turn one way and CLK changes before DT. Turn the other way and DT changes first. The board only has to see which came first. That is called **quadrature**. Unlike a potentiometer, an encoder has no end stop and no fixed position: it only reports how far it moved.
