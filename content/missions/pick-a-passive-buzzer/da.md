## title

Vælg en passiv summer

## summary

En passiv summer har ingen egen melodi. En 555-timer giver den et signal, og den spiller i den tonehøjde.

## complete

Din summer spiller en tone. 555'eren tænder og slukker sin udgang hundredvis af gange i sekundet. En passiv summer følger det signal, så tonen er den, timeren bestemmer. En magnetisk summer og en mini-piezosummer virker på samme måde, med en anden lyd og en anden strøm.

## step:add-capacitor

555-timeren og dens to modstande er klar. Tilføj en **keramisk kondensator** fra timerens ben 2 og 6 til −skinnen. Dens 100 nF er helt rigtige.

## step:add-buzzer

Tilføj en **passiv summer** fra timerens udgang (ben 3) til −skinnen. En **magnetisk summer** eller en **mini-piezosummer** duer også. Tryk på **Kør**.

## hint:needs-capacitor

Træk en **keramisk kondensator** fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:capacitor-not-on-timer

Det ene ben på kondensatoren skal dele kolonne med Ledningen fra ben 2 og 6. Det andet ben går til −skinnen.

## hint:needs-buzzer

Træk en **passiv summer** fra skuffen **Dele**.

## hint:buzzer-not-on-output

Summerens +ben skal dele kolonne med timerens ben 3.

## hint:buzzer-not-to-minus

Summerens −ben skal gå til −skinnen.

## hint:keep-running

Lad kredsløbet køre lidt længere.

## hint:no-sound

Summeren får aldrig en høj spænding. Tjek kondensatoren, og at summeren sidder på ben 3.

## hint:stuck-on

Summerens spænding falder aldrig. Timeren skifter ikke. Tjek kondensatoren.

## deeper:passive-or-active

En passiv summer er kun en spole eller en krystal, der bevæger sig, når spændingen ændrer sig. Tonehøjden kommer fra signalet, så én summer kan spille mange toner. En aktiv summer har sin egen oscillator og spiller altid én tone. En passiv er billigere at lave, og den har brug for en signalkilde som en 555 eller et boards tone().
