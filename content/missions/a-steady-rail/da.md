## title

En stabil skinne

## summary

En regulator gør en høj, svingende spænding til en stabil lavere. Byg en skinne ud fra en 18 V-forsyning.

## complete

Regulatoren sænkede 18 V til en stabil lavere spænding, og LED'en lyste på den. En 7805 giver 5 V, en 7812 giver 12 V og en AMS1117 giver 3,3 V. Den ekstra spænding bliver til varme i regulatoren. De to kondensatorer glatter bulerne ud.

## step:add-regulator

Forsyningen giver 18 V. Tilføj en **regulator**. Enhver duer, som **7805**, **7812** eller **AMS1117**. Forbind dens **IN**-ben til +skinnen og dens **GND**-ben til −skinnen. Lad **OUT** være fri.

## step:add-lamp

Tilføj en **modstand** og en **rød LED** efter **OUT**-benet. Sæt modstanden til 1 kΩ. Sæt LED'ens korte ben på −skinnen. Tryk på **Kør**. LED'en lyser, og udgangen ligger et godt stykke under 18 V.

## step:add-capacitors

Tilføj to **elektrolytkondensatorer på 63 V** for at glatte skinnen ud. 18 V ville være for meget for en lille på 16 V. Sæt en mellem **IN** og **GND**, og en mellem **OUT** og **GND**. Deres lange ben går mod den højeste spænding. Sæt den på **IN** til 100 µF og den på **OUT** til 1 µF. Tryk på **Kør**.

## hint:needs-regulator

Træk en **regulator** fra skuffen **Dele** over på brættet.

## hint:input-not-wired

Regulatorens **IN**-ben skal til +skinnen.

## hint:ground-not-wired

Regulatorens **GND**-ben skal til −skinnen.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:needs-led

Tilføj en **LED** efter regulatorens **OUT**-ben.

## hint:output-voltage

Regulatorens udgang er ikke rigtig. Tjek, at alle tre ben er forbundet.

## hint:output-low

Der kommer næsten ingen spænding ud. Tjek, at **IN** sidder på +skinnen og **GND** på −skinnen.

## hint:output-high

Udgangen er lige så høj som forsyningen. Tjek, at **OUT** er det ben, der fodrer LED'en.

## hint:led-current

LED'ens strøm er ikke rigtig. Er modstanden sat til 1 kΩ?

## hint:led-dark

LED'en er mørk. Vender den rigtigt, og er den forbundet til **OUT**-benet?

## hint:needs-capacitors

Tilføj to **kondensatorer**, en på hver side af regulatoren.

## hint:cap-not-wired

Hver kondensators korte ben går til −skinnen.

## deeper:wasted-heat

En lineær regulator brænder det af, den ikke bruger. En 7805 på 18 V sænker 13 V. Med 100 mA flydende er det 13 × 0,1 = 1,3 W varme. Derfor spilder et stort fald energi og bliver varmt.

## deeper:dropout

En regulator har brug for, at indgangen ligger lidt over udgangen for at virke. En 7805 har brug for omkring 7 V ind. Regulatorer med lavt spændingsfald, som LM2940, LP2950 og AMS1117, klarer sig med langt mindre.
