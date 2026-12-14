<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **ESC** (elektronisk fartregulator) driver en børsteløs motor fra et batteri.

Den tager imod servopulser, så brug Servo-biblioteket. En puls på 1 ms er stop, og 2 ms er fuld fart.

Når den får strøm, spiller den tre stigende toner. Så venter den på en stoppuls, før den vil køre. Det kaldes at armere den. Hvis den ser fuld fart først, bipper den og forbliver slukket.

Dens 5V-ledning er en BEC: en 5 V-forsyning, der kan give strøm til dit board.
