## title

Välj en högtalare

## summary

En högtalare är en spole av tråd. En på 4 Ω, 8 Ω eller 16 Ω behöver ett motstånd för att 555-kretsen ska kunna driva den.

## complete

Din högtalare spelar en ton. 100 Ω-motståndet begränsar strömmen, så timern kan driva spolen. En 4 Ω-högtalare skulle ta mer ström och en 16 Ω mindre, eftersom spolen är det enda som begränsar den. Högtalarens storlek ändrar hur högt den låter, inte hur hög tonen är.

## step:add-resistor

555-timern är klar och gör en ton. Lägg till ett **motstånd** från timerns utgång (stift 3) till en ledig kolumn. Markera det och ställ **Resistans** på 100 Ω.

## step:add-speaker

Lägg till en **högtalare** från motståndets fria ben till −-skenan. En **högtalare (16 Ω)** är en bra början. En **högtalare (4 Ω)**, en **minihögtalare** eller den vanliga högtalaren går också bra. Dess +-ben går till motståndet. Tryck på **Kör**.

## hint:needs-resistor

Dra ett **motstånd** från lådan **Delar** och ställ in det på 100 Ω.

## hint:short-circuit

Plussidan och minussidan är ihopkopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:resistor-not-on-output

Ett ben på motståndet måste dela kolumn med timerns utgång, stift 3.

## hint:needs-speaker

Dra en **högtalare** från lådan **Delar**.

## hint:speaker-not-in-chain

Kedjan måste gå så här: stift 3, motståndet, högtalarens +-ben, högtalarens −-ben, −-skenan.

## hint:keep-running

Låt kretsen köra lite längre.

## hint:no-sound

Det flyter nästan ingen ström i högtalaren. Kolla högtalarens ben och motståndet.

## hint:stuck-on

Det flyter ström hela tiden. Kolla att timern har sin kondensator.

## deeper:coil-and-resistor

Vid likström är en högtalare bara sin spole. 100 Ω-motståndet och 16 Ω-spolen sitter i serie, så när utgången är hög

$$ I ≈ 4.3 V / (100 + 16) Ω ≈ 37 mA $$

En 4 Ω-högtalare skulle ta ungefär 41 mA här. Motståndet gör det mesta av begränsningen, så en liten spole ensam skulle dra för mycket ström från timern.
