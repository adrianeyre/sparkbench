<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **ESC** (elektronische snelheidsregelaar) stuurt een borstelloze motor aan vanaf een accu.

Hij krijgt servopulsen, dus gebruik de Servo-bibliotheek. Een puls van 1 ms is stop, en 2 ms is volle snelheid.

Als hij aangaat, speelt hij drie stijgende tonen. Dan wacht hij op een stoppuls voordat hij wil draaien. Dat heet armen. Ziet hij eerst volle snelheid, dan piept hij en blijft hij uit.

Zijn 5V-draad is een BEC: een 5 V-voeding die je board stroom kan geven.
