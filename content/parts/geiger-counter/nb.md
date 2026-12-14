<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **geigerteller** teller ioniserende stråling. Det lange geiger–müller-røret av glass er fylt med gass på 400 V: hver partikkel som går gjennom, lager et bitte lite skred av strøm, som kortet gjør om til et klikk på buzzeren, et blink på LED-en og en puls på utgangen.

Pinnerekken med tre pinner har GND, 5V og VIN. Selv om navnet sier noe annet, er VIN utgangen: den er trukket opp og går lav i omtrent 100 µs for hver telling. Koble den til en pinne på kortet og tell de fallende flankene med et avbrudd (interrupt). Tellingene kommer tilfeldig: omtrent 151,5 i minuttet for hver µSv/h, så bakgrunnsstråling (omtrent 0,1 µSv/h) gir rundt 15 i minuttet.

Still inn **Strålingsnivå** i µSv/h under en kjøring.
