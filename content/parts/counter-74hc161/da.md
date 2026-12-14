<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC161** er en 4-bit binær tæller. Q0 til Q3 giver tallet, fra 0 til 15.

Den tæller, når CP går fra lav til høj, men kun mens CEP og CET begge er høje. Alle fire bits skifter i samme øjeblik.

Lav på MR̄ sætter den til 0 med det samme. Lav på PĒ indlæser tallet på D0 til D3 ved næste klokpuls. TC går høj ved 15, klar til at give klokke til den næste chip.

Den kører fra 2 V til 6 V. Forbind indgange, du ikke bruger, til + eller −.
