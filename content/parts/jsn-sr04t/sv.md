<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**JSN-SR04T** är en vattentät ultraljudssensor för avstånd. En tät givare på en 2,5 m lång kabel skickar en ljudskur och lyssnar efter ekot med samma givare; ett styrkort tar tiden. Den använder samma stift som HC-SR04: en puls på 10 µs på **Trig** startar en mätning, och **Echo** är hög under ljudets tur och retur.

Styrkortet har fyra stift: 5V, Trig, Echo och GND, och går på 3 V till 5,5 V. Den mäter från ungefär **25 cm till 4,5 m**. Närmare än 25 cm ringer givaren fortfarande efter sin egen skur, så den kan inte höra ekot: det är dess döda zon.

Den passar för nivån i vattentankar, parkeringssensorer på bilar och utomhusrobotar. På en robot i Arenan mäter den det verkliga avståndet framåt.
