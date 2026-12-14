## title

Välj en termistor

## summary

En NTC-termistors motstånd sjunker när den blir varm. Sätt en i en spänningsdelare och se dess spänning falla.

## complete

Din termometer fungerar. Vid 25 °C är termistorn på 4,7 kΩ lika stor som motståndet ovanför, så de tar hälften var av 5 V. När den värms upp till 80 °C sjunker dess motstånd till ungefär 600 Ω, så den tar bara en liten del av spänningen. En termistor på 10 kΩ skulle göra samma jobb med ett annat motstånd.

## step:add-thermistor

Lägg till en **NTC-termistor** under motståndet på 4,7 kΩ. Vilken som helst duger: **Termistor**, **NTC-termistor (100 kΩ)** eller **NTC-termistor (4,7 kΩ)**. Det ena benet sitter vid motståndet och det andra vid den svarta kabeln. Tryck på **Kör**. Vid 25 °C är den lika stor som motståndet, så mitten ligger på ungefär 2,5 V.

## step:warm-up

Markera termistorn och höj **Temperatur** till 80 °C. Dess motstånd sjunker, så mittspänningen faller under 1 V.

## tip:warm-up

Markera termistorn och skjut sedan **Temperatur** uppåt medan Kretsen kör.

## hint:needs-thermistor

Dra en **NTC-termistor** från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:thermistor-not-at-top

Ett termistorben måste dela kolumn med den fria änden av motståndet på 4,7 kΩ.

## hint:thermistor-not-to-minus

Det andra termistorbenet måste dela kolumn med den svarta kabeln.

## hint:mid-voltage

Mittspänningen är inte rätt än. Kontrollera båda termistorbenen.

## hint:mid-warm

Mittspänningen är inte låg nog än.

## hint:still-cool

Mittspänningen är fortfarande hög. Markera termistorn och höj **Temperatur** till 80 °C.

## deeper:beta-value

En termistors motstånd följer en kurva som bestäms av dess **beta**-värde. För den på 4,7 kΩ är beta ungefär 3950 K. Den på 100 kΩ har ett beta på ungefär 4250 K. Värm upp den, så sjunker motståndet snabbt först och sedan långsammare.
