<!-- Mission 114. Words only: the circuit and checks are in drive-a-square.json. -->

## title

Kjør en firkant

## summary

Kjør fremover, snu en kvart runde, og gjør det fire ganger: roboten tegner en firkant.

## complete

Roboten din kjørte en firkant og havnet nær der den startet. Hver side var en kjøretur rett frem. Hvert hjørne var en kvart runde på stedet. Programmet bestemmer hvor lenge hver del varer.

## step:join-right-motor

Høyre motor kan ikke få beskjed om hvilken vei den skal gå ennå. Legg til to ledninger: én fra pinne 8 på kortet til pinne 10 på driveren, og én fra pinne 2 til pinne 15 på driveren.

## step:square

Åpne **Arena** og trykk **Kjør**. Roboten kjører fremover og snur så mot venstre på stedet, fire ganger. Den skal kjøre over målsonen i det fjerne hjørnet og snu helt rundt.

## tip:square

Velg **Arena** over benken, og trykk så **Kjør**. Starter du på benken, blir roboten stående løftet opp, så den kan ikke kjøre. Skjer det, trykker du **Nullstill** og kjører igjen i arenaen.

## hint:right-input-a-missing

Koble pinne 8 på kortet til pinne 10 på driveren, der spøkelseshintet viser.

## hint:right-input-b-missing

Koble pinne 2 på kortet til pinne 15 på driveren, der spøkelseshintet viser.

## hint:missed-corner

Roboten nådde ikke det fjerne hjørnet. Sjekk at begge hjulene går fremover på de rette strekningene.

## hint:not-turned-round

Roboten har ikke snudd helt rundt. Sjekk at høyre hjul går fremover mens venstre går bakover i hvert hjørne.

## deeper:dead-reckoning

Roboten vet ikke hvor den er. Den kjører bare en stund og snur en stund. Dette kalles **bestikkregning**. Små feil legger seg oppå hverandre i hvert hjørne, så etter mange firkanter havner den på avveie. Ekte roboter sjekker med sensorer, som hjulteller eller kompass, for å holde kursen.
