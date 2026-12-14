<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **Pro Mini-achtig board** is een piepklein board gebouwd rond de ATmega328P, dezelfde chip als het Uno-achtige board, maar zonder USB-aansluiting en zonder USB-naar-seriëlechip. Zo blijft het klein en goedkoop voor bouwwerken waarin het board binnenin blijft zitten.

Om een programma te uploaden of de seriële monitor te gebruiken, sluit je een **USB-serieeladapter** aan op zijn programmeerheader met zes pinnen: TXD van de adapter aan RXI van het board, zijn RXD aan TXO van het board, en GND aan GND. Zonder adapter gaat de seriële tekst van het board nergens heen.

Voed het met een stabiele 5 V of 3,3 V op VCC, of met 6–12 V op RAW via zijn eigen spanningsregelaar. Zijn instelling kiest 5 V of 3,3 V. Meer dan 5,5 V op VCC, meer dan 12 V op RAW of de voeding verkeerd om maakt het kapot.
