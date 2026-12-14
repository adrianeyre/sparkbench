<!-- Mission 132. Words only: the circuit and checks are in follow-the-oval.json. -->

## title

Follow the oval

## summary

Join the array’s left and right sensors to the board, and the robot drives right round an oval of black tape.

## complete

Your robot drove a whole lap of the oval without losing the line. On the straights the middle sensor saw the tape. On the bends the tape slid under a side sensor, and the robot turned that way.

## step:join-sides

The Program can’t see the sensors either side of the middle yet. Add two Wires: one from the array’s **D2** to the board’s pin 3, and one from **D4** to pin 11.

## step:lap

Open the **Arena** and press **Run**. The robot should drive right round the oval and back to where it started, with its sensors over the line all the way.

## tip:lap

Choose **Arena** above the Bench, then press **Run**. A Run started on the Bench keeps the robot propped up, so it can’t drive. If that happens, press **Reset** and Run again in the Arena.

## hint:left-missing

Join the array’s D2 to the board’s pin 3, where the Ghost hint shows.

## hint:right-missing

Join the array’s D4 to the board’s pin 11, where the Ghost hint shows.

## hint:lost-the-line

The robot ran off the line at a bend. It can only turn when a side sensor tells the board where the line is. Check both Wires.

## hint:no-lap

The robot hasn’t come back round to its start yet. Keep it running in the Arena, and check it follows the bends.

## deeper:bang-bang

This Program only ever stops a wheel or drives both. It never steers gently. This is called **bang-bang** control, like a heating system that is either on or off. It works, but the robot wiggles. Better line followers use the analog outputs to steer more when the line is further from the middle.
