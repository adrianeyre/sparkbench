<!-- Mission 117. Words only: the circuit and checks are in follow-the-oval.json. -->

## title

Følg ovalen

## summary

Koble den venstre og den høyre sensoren på sensorrekken til kortet, så kjører roboten hele veien rundt en oval av svart tape.

## complete

Roboten din kjørte en hel runde rundt ovalen uten å miste linjen. På langsidene så den midterste sensoren tapen. I svingene gled tapen inn under en sidesensor, og roboten svingte den veien.

## step:join-sides

Programmet kan ikke se sensorene på hver side av midten ennå. Legg til to ledninger: én fra **D2** på sensorrekken til pinne 3 på kortet, og én fra **D4** til pinne 11.

## step:lap

Åpne **Arena** og trykk **Kjør**. Roboten skal kjøre hele veien rundt ovalen og tilbake dit den startet, med sensorene over linjen hele tiden.

## tip:lap

Velg **Arena** over benken, og trykk så **Kjør**. Starter du på benken, blir roboten stående løftet opp, så den kan ikke kjøre. Skjer det, trykker du **Nullstill** og kjører igjen i arenaen.

## hint:left-missing

Koble D2 på sensorrekken til pinne 3 på kortet, der spøkelseshintet viser.

## hint:right-missing

Koble D4 på sensorrekken til pinne 11 på kortet, der spøkelseshintet viser.

## hint:lost-the-line

Roboten kjørte av linjen i en sving. Den kan bare svinge når en sidesensor forteller kortet hvor linjen er. Sjekk begge ledningene.

## hint:no-lap

Roboten har ikke kommet rundt til starten ennå. La den kjøre videre i arenaen, og sjekk at den følger svingene.

## deeper:bang-bang

Dette programmet stopper bare ett hjul eller kjører med begge. Det styrer aldri mykt. Dette kalles **av-på**-styring, som en varmeovn som enten er på eller av. Det virker, men roboten vingler. Bedre linjefølgere bruker de analoge utgangene til å styre mer jo lenger linjen er fra midten.
