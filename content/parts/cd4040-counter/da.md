<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4040** er en binær tæller med 12 trin. Den tæller hver gang CLK går fra høj til lav.

Q1 skifter ved hver tælling, Q2 ved hver anden, Q3 ved hver fjerde og så videre op til Q12. Læs Q1 til Q12 som et binært tal, så får du tallet, op til 4095.

Hver udgang går halvt så hurtigt som den før, så den kan også sætte farten ned på en klokke: Q4 er klokken ÷ 16.

Høj på RST sætter den tilbage til 0. Den er en CMOS-chip, der kører fra 3 V til 15 V. Forbind indgange, du ikke bruger, til −.
