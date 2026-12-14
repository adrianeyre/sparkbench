<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4017** er en titeller. Den har ti utganger, Q0 til Q9, og bare én er høy om gangen.

Hver gang CLK går fra lav til høy, flytter den høye utgangen seg ett steg videre. Etter Q9 går den tilbake til Q0. Sett en LED på hver utgang, så løper lyset langs raden. Det er et løpelys.

Hold CLK INH høy for å stoppe den. En høy på RST sender den tilbake til Q0. Koble Q5 til RST, så teller den bare til 4. CO er høy for tellingene 0 til 4, så den kan gi klokke til en brikke nummer to.

Den er en CMOS-brikke. Den går på 3 V til 15 V og er treg, omtrent 300 ns. Koble innganger du ikke bruker, til + eller −.
