<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **stapsequencer** speelt een patroon van acht tonen, één voor één. Elke keer dat zijn CLK-pin (klok) hoog wordt, gaat hij door naar de volgende toon. Na de achtste toon begint hij opnieuw.

Hij heeft drie pinnen: VCC en GND voor voeding, en CLK. De snelheid van het patroon hangt af van hoe snel je CLK pulseert. Een 555-timer die als pulsgever draait, is een goede manier om hem te klokken en een gelijkmatige lus te spelen.

Stapsequencers worden in elektronische muziek gebruikt om herhaalde lussen, baslijnen en arpeggio's te spelen, de tonen van een akkoord die na elkaar worden gespeeld.
