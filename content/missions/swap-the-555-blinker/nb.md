## title

Bytt ut 555-blinkeren

## summary

Fire ulike 555-brikker gjør samme jobb. Bruk hvilken som helst til å blinke med en LED.

## complete

LED-en din blinker. Timeren lader opp kondensatoren gjennom begge motstandene, og tømmer den så gjennom én, og utgangen bytter hver gang. En 555, en ICM7555, en TLC555 eller en LMC555 ville alle gjort denne jobben. CMOS-typene trenger langt mindre strøm.

## step:add-timer

To motstander og en kondensator er klare for timeren. Legg til en **555-timer**. En vanlig **555** er en fin start. En **ICM7555**, **TLC555** eller **LMC555** går også. Pinne 1 går til den svarte ledningen. Pinne 4 og 8 går til den røde ledningen. Pinne 2 og 6 går ved +benet på kondensatoren.

## step:add-led

Legg til en **LED** fra 470 Ω-motstanden på utgangen til timeren (pinne 3) til den svarte ledningen. Det lange benet vender mot motstanden. Trykk på **Kjør** og se den blinke i noen sekunder.

## hint:needs-timer

Dra en 555-timer fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:no-power

Pinne 8 må dele kolonne med den røde ledningen.

## hint:no-ground

Pinne 1 må dele kolonne med den svarte ledningen.

## hint:threshold-not-on-capacitor

Pinne 6 (terskel) må dele kolonne med +benet på kondensatoren.

## hint:trigger-not-on-threshold

Pinne 2 (trigger) må kobles til pinne 6 (terskel) med en Ledning.

## hint:needs-led

Dra en LED fra skuffen **Deler**.

## hint:led-not-on-output

LED-en må danne en kjede med 470 Ω-motstanden, fra utgangen på timeren (pinne 3) til den svarte ledningen. Det lange benet går ved motstanden.

## hint:keep-running

La den gå et par sekunder så du ser den blinke.

## hint:never-on

LED-en har ikke tent. Sjekk at det lange benet sitter ved motstanden.

## hint:never-off

LED-en forblir på. Sjekk kondensatoren og at pinne 2 og 6 er koblet sammen.

## deeper:cmos-timers

Den vanlige 555-en er en bipolar brikke. ICM7555, TLC555 og LMC555 er CMOS. De setter de samme tidene, med den samme matten:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$

Her blir det 1,44 ÷ (21 000 × 0,00001), omtrent 6,9 blink i sekundet. CMOS-brikkene trekker bittesmå strømmer, så de kan bruke enorme motstander og små kondensatorer for trege tider. Utgangene deres svinger også helt opp til forsyningsspenningen.
