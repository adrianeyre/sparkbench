## title

Välj ett melodichip

## summary

Ett melodichip lagrar en melodi och spelar den av sig självt. UM66 spelar Jingle Bells, och UM3481 spelar Ode till glädjen.

## complete

Ditt chip spelar sin melodi. Det lagrar sången inuti och skickar varje ton till piezon som en snabb på-och-av-signal. Båda chipen behöver bara tre ben, så de ryms i ett musikkort. De går på 3 V: mer än ungefär 4,5 V skulle skada dem.

## step:add-chip

Batteriet ger 3 V, som ett knappcellsbatteri i ett kort. Lägg till ett **melodichip**. **Melodikrets (UM3481)** spelar Ode till glädjen. **Melodikrets (UM66)** går också. Dess VDD-ben går till + och dess VSS-ben går till −.

## step:add-piezo

Lägg till en **piezoskiva** från chipets OUT-ben till −skenan. Tryck på **Kör** och slå på ljudet.

## hint:needs-chip

Dra en **melodikrets** från lådan **Delar**.

## hint:short-circuit

Plus- och minussidan är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:chip-power

Chipets VDD-ben måste gå till +skenan.

## hint:chip-ground

Chipets VSS-ben måste gå till −skenan.

## hint:needs-piezo

Dra en **piezoskiva** från lådan **Delar**.

## hint:piezo-not-on-out

Piezons +ben måste dela kolumn med chipets OUT-ben.

## hint:keep-running

Låt kretsen köras lite längre.

## hint:no-sound

Piezon får ingen signal. Kontrollera chipets ben och piezons +ben.

## hint:stuck-on

Piezons spänning sjunker aldrig. Kontrollera att dess −ben går till −skenan.

## deeper:same-chip-new-tune

De två chipen är samma konstruktion med en olika melodi inbränd. UM3481 spelar lite snabbare, med ungefär 180 slag i minuten. Vartdera tar ungefär 0,1 mA, så ett knappcellsbatteri kan driva dem i dagar.
