<!-- Mission 130. Words only: the circuit and checks are in avoid-the-wall.json. -->

## title

Obstacle avoider

## summary

Join the robot’s ultrasonic sensor to the board, so its Program can stop it before it hits a wall.

## complete

Your robot stopped before the wall without touching it. The Program pings the sensor about fifty times a second. When the echo says something is closer than 20 cm, it stops and turns away.

## step:add-echo-resistor

The sensor’s **Echo** Wire must reach the board’s pin 11 through a **resistor**. The resistor keeps the pin safe if something goes wrong. Add the resistor where the Ghost hint shows.

## step:stop-in-time

Open the **Arena** and press **Run**. The robot drives at the wall. It should stop on the goal zone, about 20 cm from the wall, and never touch it. Then it turns away.

## tip:stop-in-time

Choose **Arena** above the Bench, then press **Run**. A Run started on the Bench keeps the robot propped up, so it can’t drive. If that happens, press **Reset** and Run again in the Arena.

## hint:needs-resistor

Add a resistor from the parts drawer.

## hint:echo-not-joined

The resistor must join the sensor’s Echo Wire to the board’s pin 11. Put it where the Ghost hint shows.

## hint:missed-stop-zone

The robot didn’t stop on the goal zone. Check that the Run is in the Arena.

## hint:hit-the-wall

The robot touched the wall. Without an echo the Program can’t tell how far away the wall is. Check the resistor joins the Echo Wire to pin 11.

## deeper:speed-of-sound

Sound travels about 343 metres a second, or 0.0343 cm a microsecond. The ping goes to the wall and back, so the distance is the echo time × 0.0343 ÷ 2. That is the same as the echo time ÷ 58, as the Program works it out.
