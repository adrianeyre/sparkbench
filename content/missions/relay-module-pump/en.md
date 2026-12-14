<!-- Mission 367. Words only: the circuit and checks are in relay-module-pump.json. -->

## title

Garden pump timer

## summary

A garden pump runs on its own supply, so a board can’t power it directly. Switch it with a relay module, which keeps the pump’s circuit apart from the board.

## complete

The pump runs on a timer. The relay module’s inputs are active low: LOW on IN1 lights the opto-isolator’s LED, which turns on the relay’s driver. The relay’s contacts join COM to NO, and the pump’s own supply flows.

## step:add-pump

The board drives **IN1** of the 4-channel relay module on the Bench, and **COM1** is on +. Add the red LED as the pump, from the 470 Ω resistor on **NO1** to −. Press **Run**: each second the relay clicks over and the LED lights.

## step:pull-the-jumper

Untick the module’s **JD-VCC jumper**. Now nothing powers the relays’ coils: the input LED still lights, but the relay never clicks, so the pump stays off.

## tip:pull-the-jumper

Select the relay module and untick **JD-VCC jumper**.

## hint:needs-relays

The **4-channel relay module** should be on the Bench. Drag one from the **Parts** drawer.

## hint:needs-pump

Drag an **LED** from the **Parts** drawer onto the breadboard.

## hint:short-circuit

The + and − sides are joined directly. Remove the Wire that joins them.

## hint:in1-not-on-d7

The module’s **IN1** must reach **D7**, the pin the Program sets LOW.

## hint:com-not-on-plus

Relay 1’s **COM1** terminal must reach the red + rail.

## hint:pump-off

The red LED should light while the relay is on. Its long leg goes to the 470 Ω resistor and its short leg to −.

## hint:pump-still-on

The LED should stay dark. Untick the module’s **JD-VCC jumper**.

## deeper:active-low

The input is the cathode of the opto-isolator’s LED; its anode goes to VCC through a resistor. So the LED lights, and the relay turns on, when IN goes LOW. An unwired input stays off.

## deeper:jd-vcc

Take the JD-VCC jumper off and power JD-VCC from its own 5 V. Then the relays’ coils share nothing with the board except light inside the opto-isolators.
