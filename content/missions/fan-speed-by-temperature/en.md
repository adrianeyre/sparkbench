<!-- Mission 408. Words only: the circuit and checks are in fan-speed-by-temperature.json. -->

## title

Fan speed by temperature

## summary

A thermistor reads the hot face of a Peltier module, and a board speeds up a 4-pin PC fan as it gets warmer.

## complete

Your fan follows the heat. The board reads the thermistor, works out the temperature, and maps 25 °C to 30 °C onto a PWM duty for the fan’s blue wire. Computers cool their chips just like this.

## step:add-thermistor

The 10 kΩ resistor from pin A0 to the − rail is the bottom of a divider. Add a **thermistor** from the board’s 5V to pin A0 as its top. Press **Run**: the Serial monitor prints the temperature, about 25 °C.

## step:add-fan

Add the **PC fan**. Its +12V goes to the + rail, its GND to the − rail and its blue PWM wire to pin 9. Press **Run**: at room temperature it turns slowly.

## step:add-heat

Now some heat. Add a **Peltier module** right beside the thermistor, its red wire to the − rail and its black wire to the + rail, so its near face gets hot. Press **Run** and watch the Serial monitor: as it warms, the fan speeds up.

## hint:needs-thermistor

Drag a thermistor from the **Parts** drawer.

## hint:thermistor-not-on-a0

One leg of the thermistor must join pin A0, the other the board’s 5V.

## hint:no-temperature

The board prints nothing useful yet. Check the thermistor joins the board’s 5V and pin A0.

## hint:needs-fan

Drag a 4-pin PC fan from the **Parts** drawer.

## hint:fan-pwm

The fan’s PWM wire must join pin 9.

## hint:fan-power

The fan’s +12V wire must reach the + rail.

## hint:fan-ground

The fan’s GND must reach the − rail, so it shares the board’s ground.

## hint:needs-heat

Drag a Peltier module from the **Parts** drawer and put it near the thermistor.

## hint:fan-not-faster

The fan never reached full speed. Move the Peltier module closer to the thermistor, and check its red wire is on the − rail so its near face gets hot.

## deeper:peltier-faces

A Peltier module pumps heat from one face to the other. With current one way, the marked face gets cold. Swap the wires and the same face gets hot. Its hot face always needs a fan, or the heat builds up.

## deeper:tach-wire

A PC fan’s green wire pulses twice a turn. Count the pulses and the board can check the fan really turns, not just that it asked it to.
