<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Board im Pro-Micro-Stil** ist ein kleines 5-V-Board rund um den ATmega32U4. Anders als bei den meisten Boards hat sein Chip USB schon eingebaut, deshalb braucht es keinen USB-Seriell-Chip.

Das heißt, es kann sich als **USB-Tastatur oder -Maus** ausgeben. Mit den Bibliotheken Keyboard und Mouse kann ein Programm Text tippen und Tasten am Computer drücken oder den Mauszeiger bewegen und klicken. Schau zu, was es im gespielten Computer tippt.

Sein Serial-Port ist der USB-Anschluss selbst; die Pins TXO und RXI sind ein zweiter Port, Serial1. Seine zwei LEDs zeigen den USB-Verkehr; die RX-LED an Pin 17 leuchtet, wenn der Pin LOW ist.
