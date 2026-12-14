<!-- Mission 115. Words only: the circuit and checks are in pi-and-mega-robot.json. -->

## title

A Pi-and-Mega robot: brain and muscle

## summary

Let a Pi-style computer decide and a Mega-style board act: serial commands from the Pi make two motors turn.

## complete

The brain thinks and the muscle moves. Many robots split the work like this: a computer decides, and a microcontroller board drives the motors.

## step:add-driver

Two boards wait on the Bench. The **Pi-style computer** is the brain: its Python Program sends the letter F (forward), then S (stop). The **Mega-style board** is the muscle: its Program turns each letter into motor moves. Select each one to read it.

Motors need more current than a board pin can give, so add an **L298N-style motor driver** and a **battery** for the motors. Wire the battery **+** to the driver's **12V**, its **−** to the driver's **GND**, and join that **GND** to the Mega's **GND**.

## step:control-wires

Now the control wires. Join the Mega's **D8** to the driver's **IN1**, **D9** to **IN2**, **D10** to **IN3** and **D11** to **IN4**.

## step:add-motors

Add two **DC motors**, one for each wheel. Wire the left motor to the driver's **OUT1** and **OUT2**, and the right motor to **OUT3** and **OUT4**.

## step:usb-link

Last, join the brain to the muscle. A wire from the Pi's **USB** pin to the Mega's **USB** pin is a USB link: it carries the commands, and it powers the Mega too. Here both wires meet in one column of the breadboard.

## step:run-it

Press **Run**. The Pi starts up, then sends F: both motors turn. Two seconds later it sends S, and they stop. Open the Mega's **Serial monitor** to see each command arrive.

## tip:run-it

Press **Run**, wait for the Pi to start, and watch the motors.

## hint:driver-not-powered

Join the battery **+** to the driver's **12V**, and the battery **−** to the driver's **GND**.

## hint:no-common-ground

Join the driver's **GND** to a **GND** pin on the Mega-style board, so both agree on 0 V.

## hint:control-not-wired

Join the Mega's **D8**, **D9**, **D10** and **D11** to the driver's **IN1**, **IN2**, **IN3** and **IN4**, in that order.

## hint:motors-not-wired

Each motor joins two outputs: the left one **OUT1** and **OUT2**, the right one **OUT3** and **OUT4**. The motor's **+** goes to the first of each pair.

## hint:boards-not-linked

Join the Pi's **USB** pin and the Mega's **USB** pin, through the same breadboard column or with one wire.

## hint:no-commands

No command reached the Mega yet. Keep it running: the Pi takes a moment to start. Check the USB link joins the two **USB** pins.

## hint:motors-still

The command arrived, but the motors did not turn. Check the battery reaches the driver, and the control wires go to IN1 to IN4.

## deeper:why-two

A computer like the Pi is good at deciding: it can run big Programs, see with a camera or talk to the internet. But it can stop for a moment to do other jobs. A microcontroller board does one small job, always on time. So the Pi decides, and the Mega keeps the motors moving.

## deeper:h-bridge

Each half of the driver is an H-bridge: four switches round a motor. IN1 high and IN2 low turn it one way. Swap them and it turns the other way. Both low, and it stops.
