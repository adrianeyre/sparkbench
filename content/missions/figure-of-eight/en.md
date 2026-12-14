<!-- Mission 133. Words only: the circuit and checks are in figure-of-eight.json. -->

## title

Figure of eight

## summary

Mount the line sensor array in the middle of the robot’s front, and it follows a figure of eight, straight over the crossing.

## complete

Your robot followed the figure of eight. At the crossing, the tape runs under every sensor for a moment. The Program keeps going the way it was going, so the robot drives straight over.

## step:centre-the-array

The array is mounted at the far left of the robot’s front, so it looks beside the line, not over it. Select the array and set **Mounted under the robot** to **Front, middle**.

## step:eight

Open the **Arena** and press **Run**. The robot should follow both loops of the eight and come back to where it started, with its sensors over the line all the way.

## tip:centre-the-array

Select the line sensor array on the breadboard. Its Settings show in the panel at the side.

## tip:eight

Choose **Arena** above the Bench, then press **Run**. A Run started on the Bench keeps the robot propped up, so it can’t drive. If that happens, press **Reset** and Run again in the Arena.

## hint:array-not-centred

Select the line sensor array, then choose Front, middle under Mounted under the robot.

## hint:lost-the-line

The robot ran off the line. Check that the array is mounted in the middle of the robot’s front.

## hint:no-lap

The robot hasn’t come back round to its start yet. Keep it running in the Arena.

## deeper:sensor-placement

Where a sensor sits matters as much as what it reads. Mounted far to one side, the array looks at bare floor while the robot drives along the line. Real line followers put their sensors ahead of the wheels, so they see a bend coming before the wheels reach it.
