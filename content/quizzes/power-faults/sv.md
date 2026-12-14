## title

Strömfel

## summary

Regulatorer och nätaggregat som ger fel spänning eller ingen alls. Hitta felet.

## question:no-input

Regulatorns lysdiod förblir mörk. Vilken kabel är fel?

## hint:no-input

Är regulatorns IN-ben kopplat till +-skenan?

## explain:no-input

Kabeln till regulatorns IN-ben leder ingenstans. Ingen spänning når regulatorn, så ingenting kommer ut ur den.

## question:no-output

Lysdioden förblir mörk, men matningen är fin. Vilken del är fel?

## hint:no-output

En regulator behöver alla tre benen kopplade. Vilket ben står ensamt?

## explain:no-output

OUT-benet sitter i en rad för sig, så ingenting kopplar det till lysdioden. Regulatorn fungerar, men dess spänning når aldrig lasten.

## question:output-short

Lysdioden förblir mörk och regulatorn blir varm. Vad är fel?

## hint:output-short

Är det något som kopplar regulatorns utgång direkt till −-skenan?

## explain:output-short

Den här kabeln kopplar utgången direkt till −-skenan. Regulatorn är kortsluten och blir varm av att försöka pressa ström genom den.

## question:cap-backwards

Den stora kondensatorn på regulatorns ingång sväller och går sönder. Vad är fel?

## hint:cap-backwards

En elektrolytkondensator har ett långt +-ben. Åt vilket håll vetter det?

## explain:cap-backwards

Kondensatorn sitter åt fel håll. En elektrolytkondensator tål bara omkring 1 V baklänges, så den skadas.

## question:supply-too-low

Den här 7805:n borde ge 5 V, men dess utgång är lägre och lysdioden är svag. Vilken del är fel?

## hint:supply-too-low

En 7805 behöver minst 7 V på ingången. Vad får den?

## explain:supply-too-low

Bänkaggregatet är inställt på 3 V. En 7805 behöver ungefär 2 V mer än sin utgång, så den kan inte nå 5 V från det. Höj aggregatet till 9 V eller mer.

## question:led-too-much

Lysdioden på batteriet blinkar till och dör. Vilken del är fel?

## hint:led-too-much

Kontrollera motståndets värde.

## explain:led-too-much

Motståndet är bara 1 Ω. Då pressar ett 6 V batteripack långt för mycket ström genom lysdioden, och den brinner upp. Ungefär 330 Ω är rätt.
