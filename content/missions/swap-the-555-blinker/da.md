## title

Skift 555-blinkeren ud

## summary

Fire forskellige 555-chips gør det samme arbejde. Brug en af dem til at få en LED til at blinke.

## complete

Din LED blinker. Timeren fylder kondensatoren gennem begge modstande og tømmer den derefter gennem en, og udgangen skifter hver gang. En 555, en ICM7555, en TLC555 eller en LMC555 ville alle gøre dette arbejde. CMOS-typerne bruger langt mindre strøm.

## step:add-timer

To modstande og en kondensator er klar til timeren. Tilføj en **555-timer**. En almindelig **555** er en god start. En **ICM7555**, **TLC555** eller **LMC555** duer også. Ben 1 går til den sorte ledning. Ben 4 og 8 går til den røde ledning. Ben 2 og 6 går ved kondensatorens +ben.

## step:add-led

Tilføj en **LED** fra 470 Ω-modstanden på timerens udgang (ben 3) til den sorte ledning. Dens lange ben vender mod modstanden. Tryk på **Kør** og se den blinke i et par sekunder.

## hint:needs-timer

Træk en 555-timer fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:no-power

Ben 8 skal dele kolonne med den røde ledning.

## hint:no-ground

Ben 1 skal dele kolonne med den sorte ledning.

## hint:threshold-not-on-capacitor

Ben 6 (tærskel) skal dele kolonne med kondensatorens +ben.

## hint:trigger-not-on-threshold

Ben 2 (trigger) skal forbindes til ben 6 (tærskel) med en Ledning.

## hint:needs-led

Træk en LED fra skuffen **Dele**.

## hint:led-not-on-output

LED'en skal danne en kæde med 470 Ω-modstanden, fra timerens udgang (ben 3) til den sorte ledning. Dens lange ben går ved modstanden.

## hint:keep-running

Lad den køre et par sekunder, så du kan se den blinke.

## hint:never-on

LED'en er ikke tændt. Tjek, at dens lange ben sidder ved modstanden.

## hint:never-off

LED'en bliver ved med at lyse. Tjek kondensatoren, og at ben 2 og 6 er forbundet.

## deeper:cmos-timers

Den almindelige 555 er en bipolær chip. ICM7555, TLC555 og LMC555 er CMOS. De sætter de samme tider, med den samme matematik:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$

Her bliver det 1,44 ÷ (21 000 × 0,00001), omkring 6,9 blink i sekundet. CMOS-chipsene trækker små strømme, så de kan bruge enorme modstande og små kondensatorer til langsomme tider. Deres udgange svinger også helt op til forsyningsspændingen.
