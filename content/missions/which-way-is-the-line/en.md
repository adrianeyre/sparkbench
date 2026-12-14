<!-- Mission 131. Words only: the circuit and checks are in which-way-is-the-line.json. -->

## title

Which way is the line?

## summary

Fit a line sensor array under the robot. It sees which side the black line is on, and the robot turns towards it.

## complete

Your robot found the line and followed it to the end. At the start, only the sensor left of the middle saw the tape. The Program stopped the left wheel, so the robot turned left onto the line.

## step:add-array

Add the **5-channel line sensor array**. Its five sensors sit in a row under the front of the robot. Each output goes HIGH over a black line. Its Wires to the board are already there.

## step:find-the-line

Open the **Arena** and press **Run**. The robot starts just to the right of the line. It should turn left onto the line, then follow it to the goal zone at the end.

## tip:find-the-line

Choose **Arena** above the Bench, then press **Run**. A Run started on the Bench keeps the robot propped up, so it can’t drive. If that happens, press **Reset** and Run again in the Arena.

## hint:needs-array

Add the 5-channel line sensor array from the parts drawer.

## hint:array-unpowered

The array’s VCC must join the board’s 5V. Put the array where the Ghost hint shows.

## hint:left-not-on-board

The array’s D2 output must join the board’s pin 3. Put the array where the Ghost hint shows.

## hint:middle-not-on-board

The array’s D3 output must join the board’s pin 10. Put the array where the Ghost hint shows.

## hint:right-not-on-board

The array’s D4 output must join the board’s pin 11. Put the array where the Ghost hint shows.

## hint:missed-the-end

The robot didn’t reach the end of the line. Check that the Run is in the Arena.

## hint:lost-the-line

The robot drove off the line. Check the array’s Wires: the left sensor must go to pin 3 and the right one to pin 11.

## deeper:infrared-reflection

Each sensor has an infrared LED and a light sensor side by side. White tape and a pale floor send most of the light back. Black tape soaks it up. A comparator on the array turns each reading into HIGH (dark) or LOW (pale). The **Sensitivity** knob sets where it switches.
