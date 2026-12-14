## title

Byt ut 555-blinkaren

## summary

Fyra olika 555-chip gör samma jobb. Använd vilket som helst för att blinka med en lysdiod.

## complete

Din lysdiod blinkar. Timern laddar kondensatorn genom båda motstånden och tömmer den sedan genom ett, och utgången växlar varje gång. En 555, en ICM7555, en TLC555 eller en LMC555 skulle alla göra det här jobbet. CMOS-varianterna behöver mycket mindre ström.

## step:add-timer

Två motstånd och en kondensator är redo för timern. Lägg till en **555-timer**. En vanlig **555** är en bra början. En **ICM7555**, **TLC555** eller **LMC555** går också bra. Stift 1 går till den svarta kabeln. Stift 4 och 8 går till den röda kabeln. Stift 2 och 6 går vid kondensatorns +ben.

## step:add-led

Lägg till en **lysdiod** från 470 Ω-motståndet på timerns utgång (stift 3) till den svarta kabeln. Dess långa ben vänds mot motståndet. Tryck på **Kör** och se den blinka några sekunder.

## hint:needs-timer

Dra en 555-timer från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:no-power

Stift 8 måste dela kolumn med den röda kabeln.

## hint:no-ground

Stift 1 måste dela kolumn med den svarta kabeln.

## hint:threshold-not-on-capacitor

Stift 6 (tröskel) måste dela kolumn med kondensatorns +ben.

## hint:trigger-not-on-threshold

Stift 2 (trigger) måste förbindas med stift 6 (tröskel) med en Kabel.

## hint:needs-led

Dra en lysdiod från lådan **Delar**.

## hint:led-not-on-output

Lysdioden måste bilda en kedja med 470 Ω-motståndet, från timerns utgång (stift 3) till den svarta kabeln. Dess långa ben går vid motståndet.

## hint:keep-running

Låt den gå ett par sekunder så att du ser den blinka.

## hint:never-on

Lysdioden har inte tänts. Kontrollera att dess långa ben sitter vid motståndet.

## hint:never-off

Lysdioden förblir tänd. Kontrollera kondensatorn och att stift 2 och 6 är förbundna.

## deeper:cmos-timers

Den vanliga 555:an är ett bipolärt chip. ICM7555, TLC555 och LMC555 är CMOS. De ställer in samma tider, med samma matte:

$$ f = 1.44 / ((R_1 + 2 R_2) × C) $$

Här blir det 1,44 ÷ (21 000 × 0,00001), ungefär 6,9 blinkningar i sekunden. CMOS-chipen drar minimala strömmar, så de kan använda enorma motstånd och små kondensatorer för långsamma tider. Deras utgångar svänger också hela vägen upp till matningsspänningen.
