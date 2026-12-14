<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

A **Pi Zero-style board** is a tiny Single-board computer: a whole computer, with Wi-Fi, on a board the size of a stick of gum. It has the same 40-pin header as the Pi-style board, with 3.3 V GPIO pins numbered by their BCM numbers.

It runs one Python Program after a short start-up, which is a little slower than on the bigger Pi-style board. Drive LEDs, buttons and motors with `gpiozero`, and reach the network with `requests`. It has no analog inputs, and its pins must never get 5 V.

It sits on the Bench beside the breadboard. In Sparkbench the network is a pretend one inside your browser.
