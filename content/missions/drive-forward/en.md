<!-- Mission 127. Words only: the circuit and checks are in drive-forward.json. -->

## title

Drive forward

## summary

Add the motor driver to a robot, then watch it drive to a goal zone in the Arena.

## complete

Your robot drove forwards onto the goal zone. Both wheels turned forwards at the same speed, so it went in a straight line. Its head looked left and right on the way.

## step:add-driver

The robot needs a **motor driver** between the board and its motors. A board pin can’t give a motor enough current, but the driver can. Add the motor driver chip across the middle of the breadboard. Its Wires are already there.

## step:drive

Open the **Arena** and press **Run**. The robot drives forwards for two seconds. It should stop on the green goal zone, and look left and right on the way.

## tip:drive

Choose **Arena** above the Bench, then press **Run**. A Run started on the Bench keeps the robot propped up, so it can’t drive. If that happens, press **Reset** and Run again in the Arena.

## hint:needs-driver

Add the motor driver chip from the parts drawer.

## hint:left-motor-not-on-driver

The left motor’s Wire must reach the driver’s pin 3. Put the chip where the Ghost hint shows.

## hint:right-motor-not-on-driver

The right motor’s Wire must reach the driver’s pin 11. Put the chip where the Ghost hint shows.

## hint:driver-not-on-board

The driver’s pin 2 must join the board’s pin 4. Put the chip where the Ghost hint shows.

## hint:missed-goal

The robot didn’t reach the goal zone. Check that the Run started in the Arena, and that both wheels turn forwards.

## hint:head-still

The head didn’t turn. Check the Wire from the board’s pin 9 to the servo.

## deeper:h-bridge

Inside the motor driver are two **H-bridges**, one for each motor. An H-bridge has four switches around the motor. Close one pair and current flows one way, so the motor turns forwards. Close the other pair and it flows the other way, so the motor turns backwards. The board only sets which pair is closed. The battery gives the current.
