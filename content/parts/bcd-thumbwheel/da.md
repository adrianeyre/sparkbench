<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **BCD-tommelhjulskontakt** viser et ciffer fra 0 til 9. Klik på + eller − for at ændre det. Dens fire ben giver cifret som et binært tal: ben 1, ben 2, ben 4 og ben 8.

Hver bit, der er tændt, forbinder sit ben med det fælles ben C. Forbind C til GND og brug INPUT_PULLUP, så en bit, der er tændt, læses LAV.

Læg værdierne af de ben, der læses LAV, sammen for at få cifret. For 6 læses ben 2 og 4 LAV.
