## title

Robot power faults

## summary

A switch sends a battery pack’s power to a robot’s two wheel motors, with an LED to show it is on. Find what is wrong.

## question:switch-off

The robot’s wheels don’t turn and the status LED is dark. What is wrong?

## hint:switch-off

Check the switch between the pack and the robot.

## explain:switch-off

The switch is off, so the loop from the pack is open. Select it and tick **Switch on**: the wheels turn and the LED lights.

## question:loose-switch

The switch is on, but the robot’s wheels don’t turn and the status LED is dark. What is wrong?

## hint:loose-switch

Look at where the switch’s legs go.

## explain:loose-switch

One leg of the switch is in a row of its own, so it joins nothing. Power can’t reach the robot until the leg is back in the row with the robot’s Wires.

## question:status-led-backwards

The wheels turn, but the status LED stays dark. What is wrong?

## hint:status-led-backwards

An LED only lets current through one way.

## explain:status-led-backwards

The LED is the wrong way round. Its long leg (the anode) must face the switched + side. Turn it round and it shows the robot has power.

## question:short-across-pack

A Wire was added, and now the battery pack runs hot and the robot does nothing. What is wrong?

## hint:short-across-pack

Look for a Wire that joins + straight to −.

## explain:short-across-pack

A Wire joins the + side straight to the − side. That is a short circuit: the pack drives a huge current through the Wire and nothing reaches the robot. Remove the Wire.
