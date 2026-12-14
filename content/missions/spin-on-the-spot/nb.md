<!-- Mission 113. Words only: the circuit and checks are in spin-on-the-spot.json. -->

## title

Snurr på stedet

## summary

La det ene hjulet gå fremover og det andre bakover, så snurrer roboten rundt der den står.

## complete

Roboten din snurret rundt på stedet. Hjulene gikk like fort, men hver sin vei, så midten av roboten sto stille. Slik svinger en robot med to drevne hjul uten å flytte seg.

## step:join-enables

Motordriveren virker bare når **enable**-pinnene er HIGH. Kortet setter pinne 5 og 6 til HIGH. Legg til to ledninger: én fra pinne 5 på kortet til pinne 1 på driveren, og én fra pinne 6 til pinne 9 på driveren.

## step:spin

Åpne **Arena** og trykk **Kjør**. Venstre hjul går bakover og høyre hjul fremover. Se at roboten snurrer minst én gang rundt uten å vandre av gårde.

## tip:spin

Velg **Arena** over benken, og trykk så **Kjør**. Starter du på benken, blir roboten stående løftet opp, så den kan ikke kjøre. Skjer det, trykker du **Nullstill** og kjører igjen i arenaen.

## hint:left-enable-missing

Koble pinne 5 på kortet til pinne 1 på driveren, der spøkelseshintet viser.

## hint:right-enable-missing

Koble pinne 6 på kortet til pinne 9 på driveren, der spøkelseshintet viser.

## hint:not-spinning

Roboten har ikke snurret én gang rundt ennå. Sjekk at du kjører i arenaen, og at begge enable-ledningene er på plass.

## hint:wandered-off

Roboten flyttet seg i stedet for å snu der den står. Begge hjulene må gå like fort, men hver sin vei.

## deeper:turn-radius

Når begge hjulene går samme vei, men ulikt fort, kjører roboten i en kurve. Jo større forskjellen er, jo krappere blir kurven. Når farten er lik, men motsatt, krymper kurven til et punkt: midten av akselen. Det er å snurre på stedet.
