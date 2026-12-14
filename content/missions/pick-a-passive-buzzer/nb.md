## title

Velg en passiv summer

## summary

En passiv summer har ingen egen melodi. En 555-timer gir den et signal, og den spiller i den tonehøyden.

## complete

Summeren din spiller en tone. 555-en slår utgangen sin av og på hundrevis av ganger i sekundet. En passiv summer følger det signalet, så tonen er den timeren bestemmer. En magnetisk summer og en mini piezosummer virker på samme måte, med en annen lyd og en annen strøm.

## step:add-capacitor

555-timeren og de to motstandene er klare. Legg til en **keramisk kondensator** fra pinne 2 og 6 på timeren til −skinnen. De 100 nF er helt riktige.

## step:add-buzzer

Legg til en **passiv summer** fra utgangen på timeren (pinne 3) til −skinnen. En **magnetisk summer** eller en **mini piezosummer** går også. Trykk på **Kjør**.

## hint:needs-capacitor

Dra en **keramisk kondensator** fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:capacitor-not-on-timer

Ett ben på kondensatoren må dele kolonne med Ledningen fra pinne 2 og 6. Det andre benet går til −skinnen.

## hint:needs-buzzer

Dra en **passiv summer** fra skuffen **Deler**.

## hint:buzzer-not-on-output

+benet på summeren må dele kolonne med pinne 3 på timeren.

## hint:buzzer-not-to-minus

−benet på summeren må gå til −skinnen.

## hint:keep-running

La kretsen gå litt lenger.

## hint:no-sound

Summeren får aldri en høy spenning. Sjekk kondensatoren og at summeren sitter på pinne 3.

## hint:stuck-on

Spenningen på summeren faller aldri. Timeren bytter ikke. Sjekk kondensatoren.

## deeper:passive-or-active

En passiv summer er bare en spole eller en krystall som beveger seg når spenningen endrer seg. Tonehøyden kommer fra signalet, så én summer kan spille mange toner. En aktiv summer har sin egen oscillator og spiller alltid én tone. En passiv koster mindre å lage, og den trenger en signalkilde som en 555 eller tone() på et kort.
