## title

Dämpa en dörrklocka

## summary

Sätt en X2-säkerhetskondensator över 12 V-sidan på en dörrklocketransformator.

## complete

X2-kondensatorn sitter över transformatorns 12 V-sida. Den släpper bara igenom några milliampere, så klockan ändras inte. De riktiga tar upp elektriskt brus. Arbeta aldrig på riktig nätspänning: det här är en simulering.

## step:add-the-capacitor

Lägg till en **X2-säkerhetskondensator** på kopplingsdäcket. Koppla det ena benet till transformatorns S1 och det andra benet till dess S2. Ställ in dess kapacitans på 1 µF.

## step:run-it

Tryck på **Kör**. Klockan drar in som förut. En liten ström går också genom kondensatorn.

## tip:add-the-capacitor

Koppla från transformatorn till ett hål i samma kolumn som varje ben på kondensatorn.

## tip:run-it

Tryck på Kör och låt den gå.

## hint:no-capacitor

Lägg till en X2-säkerhetskondensator på kopplingsdäcket och ställ in den på 1 µF.

## hint:across-secondary

Koppla det ena benet till transformatorns S1 och det andra benet till dess S2.

## hint:bell-silent

Spolen drar ingen ström. Körs kretsen?

## hint:capacitor-idle

Kondensatorn leder ingen ström än. Kontrollera dess Kablar och kör sedan.

## deeper:x2-rating

X2-kondensatorer är gjorda för att haverera säkert över nätspänning: om en slår igenom öppnar den sig i stället för att börja brinna. De är klassade för 275 V AC. Här sitter den på 12 V, där en 1 µF-kondensator släpper igenom ungefär 4 mA, eftersom strömmen är 2π gånger frekvensen, gånger kapacitansen, gånger spänningen.
