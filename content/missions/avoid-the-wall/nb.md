<!-- Mission 115. Words only: the circuit and checks are in avoid-the-wall.json. -->

## title

Hinderunngåer

## summary

Koble robotens ultralydsensor til kortet, så programmet kan stoppe roboten før den kjører inn i en vegg.

## complete

Roboten din stoppet foran veggen uten å røre den. Programmet sender et lydsignal fra sensoren omtrent femti ganger i sekundet. Når ekkoet sier at noe er nærmere enn 20 cm, stopper roboten og snur seg bort.

## step:add-echo-resistor

**Echo**-ledningen fra sensoren må nå pinne 11 på kortet gjennom en **motstand**. Motstanden beskytter pinnen hvis noe går galt. Legg til motstanden der spøkelseshintet viser.

## step:stop-in-time

Åpne **Arena** og trykk **Kjør**. Roboten kjører mot veggen. Den skal stoppe på målsonen, omtrent 20 cm fra veggen, og aldri røre den. Så snur den seg bort.

## tip:stop-in-time

Velg **Arena** over benken, og trykk så **Kjør**. Starter du på benken, blir roboten stående løftet opp, så den kan ikke kjøre. Skjer det, trykker du **Nullstill** og kjører igjen i arenaen.

## hint:needs-resistor

Legg til en motstand fra dellisten.

## hint:echo-not-joined

Motstanden må koble Echo-ledningen fra sensoren til pinne 11 på kortet. Sett den der spøkelseshintet viser.

## hint:missed-stop-zone

Roboten stoppet ikke på målsonen. Sjekk at du kjører i arenaen.

## hint:hit-the-wall

Roboten rørte veggen. Uten et ekko kan ikke programmet vite hvor langt unna veggen er. Sjekk at motstanden kobler Echo-ledningen til pinne 11.

## deeper:speed-of-sound

Lyd går omtrent 343 meter i sekundet, eller 0.0343 cm i mikrosekundet. Lydsignalet går til veggen og tilbake, så avstanden er ekkotiden × 0.0343 ÷ 2. Det er det samme som ekkotiden ÷ 58, slik programmet regner det ut.
