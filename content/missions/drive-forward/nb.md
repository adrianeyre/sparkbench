<!-- Mission 112. Words only: the circuit and checks are in drive-forward.json. -->

## title

Kjør fremover

## summary

Sett motordriveren på en robot, og se den kjøre til en målsone i arenaen.

## complete

Roboten din kjørte fremover og inn på målsonen. Begge hjulene gikk fremover like fort, så den kjørte rett frem. Hodet så til venstre og høyre på veien.

## step:add-driver

Roboten trenger en **motordriver** mellom kortet og motorene. En pinne på kortet kan ikke gi en motor nok strøm, men driveren kan. Sett motordriverbrikken over midten av koblingsbrettet. Ledningene er der allerede.

## step:drive

Åpne **Arena** og trykk **Kjør**. Roboten kjører fremover i to sekunder. Den skal stoppe på den grønne målsonen og se til venstre og høyre på veien.

## tip:drive

Velg **Arena** over benken, og trykk så **Kjør**. Starter du på benken, blir roboten stående løftet opp, så den kan ikke kjøre. Skjer det, trykker du **Nullstill** og kjører igjen i arenaen.

## hint:needs-driver

Legg til motordriverbrikken fra dellisten.

## hint:left-motor-not-on-driver

Ledningen fra venstre motor må nå pinne 3 på driveren. Sett brikken der spøkelseshintet viser.

## hint:right-motor-not-on-driver

Ledningen fra høyre motor må nå pinne 11 på driveren. Sett brikken der spøkelseshintet viser.

## hint:driver-not-on-board

Pinne 2 på driveren må kobles til pinne 4 på kortet. Sett brikken der spøkelseshintet viser.

## hint:missed-goal

Roboten nådde ikke målsonen. Sjekk at du startet i arenaen, og at begge hjulene går fremover.

## hint:head-still

Hodet snudde seg ikke. Sjekk ledningen fra pinne 9 på kortet til servoen.

## deeper:h-bridge

Inne i motordriveren er det to **H-broer**, én for hver motor. En H-bro har fire brytere rundt motoren. Lukk det ene paret, så går strømmen én vei, og motoren går fremover. Lukk det andre paret, så går strømmen andre veien, og motoren går bakover. Kortet velger bare hvilket par som er lukket. Strømmen kommer fra batteriet.
