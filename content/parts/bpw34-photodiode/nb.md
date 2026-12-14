<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **BPW34-fotodiode** er en flat lyssensor med et stort, firkantet vindu. Lys som faller på den, lager en liten strøm.

Koble den baklengs: katoden (K) til +, og anoden (A) gjennom en motstand til GND. Da vokser strømmen med lyset. I et lyst rom er den omtrent 70 µA. Med 10 kΩ blir det omtrent 0,7 V over motstanden, og det kan analogRead måle.

Alene, uten noe annet i kretsen, lager den omtrent 0,35 V i sterkt lys, som en bitteliten solcelle.

På benken kan du dra opp eller ned på den under en kjøring for å endre lyset.
