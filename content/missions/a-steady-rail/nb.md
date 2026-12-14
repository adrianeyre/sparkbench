## title

En jevn skinne

## summary

En regulator gjør en høy, ustabil spenning om til en jevn, lavere en. Bygg en skinne fra en 18 V-forsyning.

## complete

Regulatoren senket 18 V til en jevn, lavere spenning, og LED-en lyste på den. En 7805 gir 5 V, en 7812 gir 12 V og en AMS1117 gir 3,3 V. Den ekstra spenningen blir til varme i regulatoren. De to kondensatorene jevner ut kvalene.

## step:add-regulator

Forsyningen gir 18 V. Legg til en **regulator**. Hvilken som helst duger, som **7805**, **7812** eller **AMS1117**. Koble **IN**-benet til +skinnen og **GND**-benet til −skinnen. La **OUT** være fri.

## step:add-lamp

Legg til en **motstand** og en **rød LED** etter **OUT**-benet. Sett motstanden til 1 kΩ. Sett LED-ens korte ben på −skinnen. Trykk på **Kjør**. LED-en lyser, og utgangen ligger godt under 18 V.

## step:add-capacitors

Legg til to **elektrolyttkondensatorer på 63 V** for å jevne ut skinnen. 18 V ville vært for mye for en liten på 16 V. Sett en mellom **IN** og **GND**, og en mellom **OUT** og **GND**. De lange bena går mot den høyeste spenningen. Sett den på **IN** til 100 µF og den på **OUT** til 1 µF. Trykk på **Kjør**.

## hint:needs-regulator

Dra en **regulator** fra skuffen **Deler** over på brettet.

## hint:input-not-wired

Regulatorens **IN**-ben må til +skinnen.

## hint:ground-not-wired

Regulatorens **GND**-ben må til −skinnen.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:needs-led

Legg til en **LED** etter regulatorens **OUT**-ben.

## hint:output-voltage

Regulatorens utgang er ikke riktig. Sjekk at alle tre bena er koblet.

## hint:output-low

Nesten ingen spenning kommer ut. Sjekk at **IN** sitter på +skinnen og **GND** på −skinnen.

## hint:output-high

Utgangen er like høy som forsyningen. Sjekk at **OUT** er benet som mater LED-en.

## hint:led-current

LED-ens strøm er ikke riktig. Er motstanden satt til 1 kΩ?

## hint:led-dark

LED-en er mørk. Vender den riktig vei, og er den koblet til **OUT**-benet?

## hint:needs-capacitors

Legg til to **kondensatorer**, en på hver side av regulatoren.

## hint:cap-not-wired

Det korte benet på hver kondensator går til −skinnen.

## deeper:wasted-heat

En lineær regulator brenner av det den ikke bruker. En 7805 på 18 V senker 13 V. Med 100 mA som flyter blir det 13 × 0,1 = 1,3 W varme. Derfor sløser et stort fall med energi og blir varmt.

## deeper:dropout

En regulator trenger at inngangen er litt over utgangen for å virke. En 7805 trenger rundt 7 V inn. Regulatorer med lavt spenningsfall, som LM2940, LP2950 og AMS1117, klarer seg med mye mindre.
