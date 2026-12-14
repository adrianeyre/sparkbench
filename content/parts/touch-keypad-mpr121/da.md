<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **berøringstastatur** har 12 felter, 0 til 11, der mærker din finger uden bevægelige dele. En chip i MPR121-stil måler hvert felt. En finger nær et felt ændrer, hvor meget ladning det holder, og dets måling falder.

Chippen taler over **I2C** på adresse 0x5A, eller 0x5B til 0x5D, hvis du ændrer den. Dens **IRQ**-ben går LAV, når en berøring begynder eller slutter. Den slipper, når Programmet læser, hvilke felter der berøres.

Det kører på 3,3 V. Forbindes det til 5 V, kan det tage skade.

På Værkbænken kan du røre et felt under en kørsel for at holde det.
