<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4017** er en dekadetæller. Den har ti udgange, Q0 til Q9, og kun én er høj ad gangen.

Hver gang CLK går fra lav til høj, rykker den høje udgang én plads videre. Efter Q9 går den tilbage til Q0. Sæt en LED på hver udgang, så løber lyset hen ad rækken. Det er et LED-løbelys.

Hold CLK INH høj for at stoppe den. Høj på RST sender den tilbage til Q0. Forbind Q5 til RST, så tæller den kun til 4. CO er høj ved tallene 0 til 4, så den kan give klokke til en chip mere.

Den er en CMOS-chip. Den kører fra 3 V til 15 V og er langsom, ca. 300 ns. Forbind indgange, du ikke bruger, til + eller −.
