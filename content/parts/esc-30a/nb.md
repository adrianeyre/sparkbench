<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **ESC** (elektronisk fartsregulator) driver en børsteløs motor fra et batteri.

Den tar imot servopulser, så bruk Servo-biblioteket. En puls på 1 ms er stopp, og 2 ms er full fart.

Når den får strøm, spiller den tre stigende toner. Så venter den på en stopp-puls før den vil kjøre. Dette kalles å armere. Hvis den ser full fart først, piper den og forblir av.

5V-ledningen er en BEC: en 5 V-forsyning som kan gi strøm til kortet ditt.
