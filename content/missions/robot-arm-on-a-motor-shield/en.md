<!-- Mission 174. Words only: the circuit and checks are in robot-arm-on-a-motor-shield.json. -->

## title

Robot arm on a motor shield

## summary

A motor shield sits on the Uno-style board. Give a robot arm its base motor on M1 and its shoulder servo on SER1, and run both from one Program.

## complete

The arm moves. The shield’s two L293D chips drive the base motor from the battery on EXT_PWR, and its latch chip holds the motors’ directions, so the board needs only a few pins for four motors.

## step:add-base

A **motor shield** is stacked on the **Uno-style board**, and its **M1** terminals and **EXT_PWR** are already wired to the breadboard. Select the board to read its Program.

Add a **DC motor** for the arm’s base, its two leads in the strips the **M1** wires go to.

## step:add-shoulder

Add a **servo** for the shoulder. Its **signal** goes to the strip wired to **SER1**’s S pin (pin 10), **V+** to the strip from SER1’s + pin, and **GND** to the **−** rail.

## step:run-it

Press **Run**. The base motor turns and the shoulder lifts and lowers. The **Serial monitor** says what the shoulder is doing.

The board never wires M1’s direction itself: it sends it, one bit at a time, to the shield’s **74HC595 latch** (data on pin 8, clock on 4, latch on 12). The latch holds the bit on its **QC** Pin, which tells the L293D which way to turn M1.

## tip:run-it

Press **Run** and watch the arm.

## hint:needs-base

Drag a **DC motor** from the **Parts** drawer onto the breadboard.

## hint:base-not-on-m1

Put the motor’s two leads in the two strips the wires from the shield’s **M1** terminals go to.

## hint:needs-shoulder

Drag a **servo** from the **Parts** drawer.

## hint:shoulder-not-on-ser1

The servo’s **signal** goes to the strip wired to **SER1 S** (pin 10), and **V+** to the strip wired to **SER1 +** (5 V).

## hint:shoulder-no-ground

Wire the servo’s **GND** to the **−** rail.

## hint:base-still

The base motor isn’t turning. Check its leads are in the **M1** strips, and that **EXT_PWR** is still wired to the battery: the motors take their power from there, not from the board.

## hint:latch-not-set

The latch’s **QC** Pin is still low, so M1 has no direction. Press **Run**: the Program’s `base.run(FORWARD)` shifts the direction bits into the latch on pins 8 and 4, then pulses pin 12 to show them.

## hint:no-serial

Open the **Serial monitor** under the board while it Runs.

## deeper:latch

Four motors need eight direction signals, but the shield uses only four of the board’s pins for them. **AFMotor** sends the eight bits one at a time to a **74HC595 latch** (data on 8, clock on 4, latch on 12, enable on 7), which holds them on its eight outputs. Each motor’s speed is PWM on its own pin: 11, 3, 6 and 5.

## deeper:ext-pwr

A motor can take more current than the board’s USB or regulator can give, and it makes electrical noise. So the L293Ds take the motors’ power from **EXT_PWR**, and only the logic runs from the board’s 5 V. The grounds are joined, so the signals have a common reference.
