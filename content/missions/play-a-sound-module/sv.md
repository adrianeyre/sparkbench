## title

Spela upp en ljudmodul

## summary

En ljudmodul spelar helt av sig själv när den har ström. En speldosa, en siren eller en ringklocka behöver bara en matning och en strömbrytare.

## complete

Modulen spelar medan strömbrytaren är på. Dessa moduler har melodin eller ljudet inbyggt. VCC ger dem ström, GND sluter slingan och strömbrytaren slår på och av dem. Byt in en siren, ett klockspel eller en telefonringare, och Kretsen är densamma.

## step:add-module

Lägg till en **ljudmodul**. En **speldosmodul** är en bra början. En **tonmodul**, en **sirenmodul**, en **elektrisk ringklocka**, en **telefonringare** eller en **klockspelsmodul** duger också. Dess GND-ben sitter vid den svarta kabeln. Låt dess VCC-ben stå i en egen kolumn så länge.

## step:add-switch

Lägg till en **vippbrytare** från den röda kabeln till modulens VCC-ben. Tryck på **Kör**. Markera strömbrytaren och slå **på** den. Modulen börjar spela.

## hint:needs-module

Dra en **ljudmodul**, till exempel en speldosmodul, från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:module-ground

Modulens GND-ben måste dela kolumn med den svarta kabeln.

## hint:needs-switch

Dra en **vippbrytare** från lådan **Delar**.

## hint:switch-not-in-chain

Strömbrytaren sitter mellan den röda kabeln och modulens VCC-ben. Ett strömbrytarben delar kolumn med vardera.

## hint:module-current

Modulen får inte rätt ström än.

## hint:module-silent

Ingen ström flyter. Markera strömbrytaren och slå **på** den.

## deeper:inside-the-module

Varje modul är ett pyttelitet kort med ett eget chip. Den spelar samma ljud så länge den har ström. Inuti drar en motståndsliknande last en jämn ström. Vid 5 V tar en modul med en last på 250 Ω ungefär

$$ I = 5 V / 250 Ω = 20 mA $$

Så en strömbrytare och ett litet batteri är allt den behöver.
