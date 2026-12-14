<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4051** er en analog multiplekser: en elektronisk dreiebryter med åtte stillinger. Tre adresselinjer, A, B og C, velger én av kanalene 0 til 7 og kobler den til COM. Signaler går begge veier, så den kan dele én analog pinne mellom åtte knotter eller sensorer, eller sende ett signal ut til ett av åtte steder.

Det er en 16-pinners brikke som går på 3 til 18 V mellom VDD og VSS. INH høy slår av alle brytere. VEE er den laveste spenningen et signal kan nå; bind den til VSS for signaler mellom 0 V og VDD. Hver bryter har omtrent hundre ohm når den er på, så den passer til spenninger og små strømmer, ikke motorer eller sterke lamper.

For å lese en kanal setter du A, B og C til nummeret dens binært, venter et øyeblikk på bryteren, og leser så COM.
