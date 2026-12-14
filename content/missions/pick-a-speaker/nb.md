## title

Velg en høyttaler

## summary

En høyttaler er en spole av ledning. En på 4 Ω, 8 Ω eller 16 Ω trenger en motstand for at 555-en skal kunne drive den.

## complete

Høyttaleren din spiller en tone. 100 Ω-motstanden begrenser strømmen, så timeren kan drive spolen. En 4 Ω-høyttaler ville tatt mer strøm og en 16 Ω mindre, fordi spolen er det eneste som begrenser den. Størrelsen på høyttaleren endrer hvor høyt den lyder, ikke hvor høy tonen er.

## step:add-resistor

555-timeren er klar og lager en tone. Legg til en **motstand** fra utgangen på timeren (pinne 3) til en ledig kolonne. Velg den og sett **Motstand** til 100 Ω.

## step:add-speaker

Legg til en **høyttaler** fra det frie benet på motstanden til −-skinnen. En **høyttaler (16 Ω)** er en god start. En **høyttaler (4 Ω)**, en **minihøyttaler** eller den vanlige høyttaleren går også. +-benet går til motstanden. Trykk **Kjør**.

## hint:needs-resistor

Dra en **motstand** fra skuffen **Deler** og sett den til 100 Ω.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:resistor-not-on-output

Ett ben på motstanden må dele kolonne med utgangen på timeren, pinne 3.

## hint:needs-speaker

Dra en **høyttaler** fra skuffen **Deler**.

## hint:speaker-not-in-chain

Kjeden må gå slik: pinne 3, motstanden, +-benet på høyttaleren, −-benet på høyttaleren, −-skinnen.

## hint:keep-running

La kretsen gå litt lenger.

## hint:no-sound

Det går nesten ingen strøm i høyttaleren. Sjekk bena på høyttaleren og motstanden.

## hint:stuck-on

Det går strøm hele tiden. Sjekk at timeren har kondensatoren sin.

## deeper:coil-and-resistor

Ved likestrøm er en høyttaler bare spolen sin. 100 Ω-motstanden og 16 Ω-spolen står i serie, så når utgangen er høy

$$ I ≈ 4.3 V / (100 + 16) Ω ≈ 37 mA $$

En 4 Ω-høyttaler ville tatt omtrent 41 mA her. Motstanden står for det meste av begrensningen, så en liten spole alene ville trukket for mye strøm fra timeren.
