<!-- Mission 129. Words only: the circuit and checks are in drive-a-square.json. -->

## title

Drive a square

## summary

Drive forwards, turn a quarter of the way round, and do it four times: the robot draws a square.

## complete

Your robot drove a square and ended up near where it started. Each side was a straight drive. Each corner was a quarter turn on the spot. The Program sets how long each one lasts.

## step:join-right-motor

The right motor can’t be told which way to turn yet. Add two Wires: one from the board’s pin 8 to the driver’s pin 10, and one from pin 2 to the driver’s pin 15.

## step:square

Open the **Arena** and press **Run**. The robot drives forwards, then turns left on the spot, four times over. It should pass over the goal zone in the far corner and turn right round.

## tip:square

Choose **Arena** above the Bench, then press **Run**. A Run started on the Bench keeps the robot propped up, so it can’t drive. If that happens, press **Reset** and Run again in the Arena.

## hint:right-input-a-missing

Join the board’s pin 8 to the driver’s pin 10, where the Ghost hint shows.

## hint:right-input-b-missing

Join the board’s pin 2 to the driver’s pin 15, where the Ghost hint shows.

## hint:missed-corner

The robot didn’t reach the far corner. Check that both wheels turn forwards on the straight parts.

## hint:not-turned-round

The robot hasn’t turned all the way round. Check that the right wheel turns forwards while the left turns backwards at each corner.

## deeper:dead-reckoning

The robot doesn’t know where it is. It just drives for a time and turns for a time. This is called **dead reckoning**. Small errors add up at every corner, so after many squares it drifts away. Real robots check with sensors, such as wheel counters or a compass, to stay on track.
