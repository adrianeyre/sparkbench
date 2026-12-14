<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC161** er en 4-bits binærteller. Q0 til Q3 gir tellingen, fra 0 til 15.

Den teller når CP går fra lav til høy, men bare mens CEP og CET begge er høye. Alle fire bitene endrer seg i samme øyeblikk.

En lav på MR̄ setter den til 0 med en gang. En lav på PĒ laster inn tallet på D0 til D3 ved neste klokkepuls. TC går høy ved 15, klar til å gi klokke til neste brikke.

Den går på 2 V til 6 V. Koble innganger du ikke bruker, til + eller −.
