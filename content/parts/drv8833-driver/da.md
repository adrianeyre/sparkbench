<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **DRV8833** er et lille board med to H-broer. Det kan drive to små DC-motorer eller én stepmotor fra 2,7 V til 10,8 V.

Hver motor har to indgange. Én høj og én lav drejer motoren den ene vej. Byt om på dem, så drejer den den anden vej. Begge lave lader den rulle frit, og begge høje bremser den.

Send PWM til den ene indgang og hold den anden lav for at styre farten.

EEP skal være høj, ellers sover chippen. Hver udgang giver op til ca. 1,5 A.
