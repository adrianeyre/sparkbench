## title

Känn av IR-ljus med en fototransistor

## summary

En IR-fototransistor släpper igenom ström när infrarött ljus träffar den. Använd en för att tända en lysdiod när IR-ljuset försvinner.

## complete

Din IR-detektor fungerar. Infrarött ljus på fototransistorn släpper igenom ström från dess C-ben till dess E-ben, så C förblir lågt. Bryt det infraröda ljuset och den slutar leda. C stiger, och NPN-transistorn slår på lysdioden.

## step:add-photo

Lägg till en **IR-fototransistor**. Dess C-ben går till kolumnen där de två motstånden på 10 kΩ möts. Dess E-ben går vid den svarta kabeln. Tryck på **Kör**. IR-ljuset är starkt, så lysdioden förblir mörk.

## step:cut-the-ir

Markera fototransistorn och skjut **IR-ljus** nedåt till 0,01 mW/cm². Lysdioden tänds.

## tip:cut-the-ir

Markera fototransistorn och skjut sedan **IR-ljus** nedåt medan Kretsen kör.

## hint:needs-photo

Dra en **IR-fototransistor** från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:photo-not-in-loop

Ingen ström flyter genom fototransistorn. Dess C-ben måste dela kolumn med de två motstånden på 10 kΩ, och dess E-ben med den svarta kabeln.

## hint:e-not-to-minus

Fototransistorns E-ben måste dela kolumn med den svarta kabeln.

## hint:led-dark

Lysdioden lyser, men IR-ljuset är starkt. Kontrollera fototransistorns ben.

## hint:led-lit-early

Lysdioden lyser, men IR-ljuset är starkt. Kontrollera fototransistorns ben.

## hint:led-lit

Lysdiodens ström är inte rätt än.

## hint:ir-still-bright

Lysdioden är fortfarande mörk. Markera fototransistorn och skjut **IR-ljus** nedåt till 0,01 mW/cm².

## deeper:invisible-light

Dina ögon kan inte se infrarött ljus, men en fototransistor kan. Ljus på dess basområde ger en ström, som förstärks som strömmen in i en transistors bas. Den används i fjärrkontroller, linjesensorer och larm med avbruten stråle.
