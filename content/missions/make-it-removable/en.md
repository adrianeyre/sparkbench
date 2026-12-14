<!-- Mission 404. Words only: the circuit and checks are in make-it-removable.json. -->

## title

Make it removable: socket the chip and use terminals

## summary

Put the 555 in an IC socket so you can swap it out, and bring the power in through a screw terminal.

## complete

Your flasher is easy to fix. The chip sits in a socket, so you can pull it out without heat. The screw terminal takes the power leads, so you can swap the battery for an adapter.

## step:socket

The 555 flasher is wired up, but its chip is missing. Place a **DIP IC socket** across the middle gap, where the Ghost hint shows. Its notch marks contact 1.

## step:chip

Push the **555 timer** into the socket, Pin 1 by the notch. It takes the first four contacts on each side. Press **Run** and watch the LED flash.

## step:terminals

Now give the power a proper way in. Place a **screw terminal** on the bottom rails, with the two Wires the Ghost hint shows: + to one way and − to the other.

## hint:needs-socket

Drag a DIP IC socket from the **Connectors** group of the **Parts** drawer.

## hint:needs-chip

Drag a 555 timer from the **Parts** drawer into the socket.

## hint:not-in-socket

The 555 isn’t in the socket. Put its Pin 1 in the socket’s contact 1, by the notch.

## hint:keep-running

Press **Run** and let it run for a few seconds.

## hint:never-on

The LED never lights. Check the 555 sits in the socket the right way round.

## hint:never-off

The LED stays on. Check the timing resistors and the capacitor are joined to the chip.

## hint:needs-terminal

Drag a 2-way screw terminal from the **Connectors** group.

## hint:terminal-not-on-supply

Join one way of the terminal to the + rail and the other to the − rail with Wires.

## deeper:why-sockets

Soldering heat can harm a chip, and a soldered chip is hard to remove. A **socket** is soldered in instead, and the chip pushes into it. Use one the same size as the chip, or one bigger, with Pin 1 at the notch.

## deeper:terminals

A **screw terminal** clamps a bare wire end under a screw. A **JST** plug does the same job for a lead with a plug on it. Both let you unplug the power without a soldering iron.
