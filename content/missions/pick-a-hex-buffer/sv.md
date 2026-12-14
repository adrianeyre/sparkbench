## title

Välj en sexfaldig buffert

## summary

En sexfaldig buffert gör en ljussensors spänning till en ren hög eller låg nivå.

## complete

Bufferten gjorde en mjuk spänning från ljussensorn till en fast hög eller låg nivå. I dagsljus lyser lysdioden. CD4050 och 74HC4050 kopierar båda ingången till utgången, sex gånger om.

## step:add-chip

En ljussensor (**LDR**) och ett 10 kΩ-motstånd skapar en spänning som ändras med ljuset. Lägg till ett **sexfaldig buffert**-chip tvärs över klyftan i mitten, vid sensorn. Endera duger: en CD4050 eller en 74HC4050.

## step:add-led

Lägg till ett 330 Ω-**motstånd** och en gul **lysdiod** från chippets utgång till −sidan. Tryck på **Kör**. Det är ljust, så lysdioden tänds.

## hint:needs-gate

Dra det sexfaldiga buffertchippet från lådan **Delar** till klyftan i mitten.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:needs-led

Dra en lysdiod från lådan **Delar**.

## hint:led-off-when-it-should-be-on

Lysdioden är släckt. Kontrollera att chippet har ström och att lysdioden sitter åt rätt håll.

## deeper:buffer

En buffert vänder inte på sin ingång, som en NOT-grind gör. Den kopierar den, men med en stark, ren utgång. Markera LDR:n och sänk dess **Ljusnivå**: när spänningen sjunker under buffertens växlingsnivå slocknar lysdioden tvärt.
