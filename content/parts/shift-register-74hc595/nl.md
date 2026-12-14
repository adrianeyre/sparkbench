<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **74HC595** is een schuifregister dat drie pinnen van het bord omzet in acht uitgangen. Het bord stuurt een byte bit voor bit: het zet SER hoog of laag en pulseert dan SRCLK, en elke puls schuift elke bit één plaats op. Zodra alle acht erin zitten, kopieert een puls op RCLK ze op hetzelfde moment naar de uitgangen QA tot QH, zodat de leds nooit flikkeren terwijl de volgende byte erin gaat.

Het is een chip met 16 pinnen. VCC en GND voeden hem met 2 tot 6 V. OĒ moet laag zijn om de uitgangen te laten werken, en SRCLR̄ moet hoog zijn, anders blijft het register leeg. QH' is de bit die van het einde valt: verbind hem met SER van een tweede 74HC595, klok beide samen, en drie pinnen sturen zestien uitgangen aan, of meer met meer chips.

Elke uitgang kan via een weerstand een led aansturen. Hij is geschikt voor rijen leds, 7-segmentcijfers, ledbalken en relaisborden. In C verstuurt `shiftOut` een byte; in MicroPython doet de driver `sr_74hc595_bitbang` dat.
