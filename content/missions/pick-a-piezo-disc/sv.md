## title

Välj en piezoskiva

## summary

En piezoskiva behöver nästan ingen ström. En 555-timer kan driva en piezodiskant eller en stor piezoskiva helt utan transistor.

## complete

Båda skivorna låter från timerns utgång. En piezoskiva är en kristall som böjer sig när spänningen ändras, så den drar nästan ingen ström. Den stora skivan har mer kristall och ger en djupare, kraftigare ton än diskanten.

## step:add-piezo

555-timern är klar. Lägg till en **piezoskiva** från timerns utgång (stift 3) till −-skenan. En **piezodiskant** är en bra början. Tryck på **Kör**.

## step:add-second

Lägg till en **stor piezoskiva** bredvid den första, med benen i samma två kolumner. Båda skivorna delar timerns signal. Tryck på **Kör**.

## hint:needs-piezo

Dra en **piezoskiva**, till exempel en piezodiskant, från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:piezo-not-on-output

Skivans +-ben måste dela kolumn med timerns stift 3.

## hint:piezo-not-to-minus

Skivans −-ben måste gå till −-skenan.

## hint:keep-running

Låt Kretsen köra lite längre.

## hint:no-sound

Skivan får aldrig en hög spänning. Kontrollera att den sitter på stift 3.

## hint:stuck-on

Skivans spänning sjunker aldrig. Kontrollera timerns kondensator.

## hint:needs-second

Dra en andra **piezoskiva** från lådan **Delar**.

## hint:discs-not-parallel

De två skivorna måste dela samma två kolumner.

## hint:second-not-to-minus

Den andra skivans −-ben måste också nå −-skenan.

## deeper:a-tiny-capacitor

En piezoskiva fungerar som en liten kondensator som också böjer sig. Den stora skivan har ungefär 60 nF och diskanten mindre. 555:an laddar och tömmer den kapacitansen, så det flyter bara en pytteliten ström. Det är därför ingen transistor behövs.
