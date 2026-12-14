<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ett **ESC** (elektroniskt fartreglage) driver en borstlös motor från ett batteri.

Det tar emot servopulser, så använd Servo-biblioteket. En puls på 1 ms är stopp, och 2 ms är full fart.

När det slås på spelar det tre stigande toner. Sedan väntar det på en stopp-puls innan det vill köra. Det kallas för att armera. Om det ser full fart först piper det och förblir avslaget.

Dess 5V-sladd är en BEC: en 5 V-matning som kan driva ditt kort.
