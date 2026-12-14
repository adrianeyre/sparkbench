## title

Trigga en ljudmodul

## summary

Vissa moduler väntar på en trigger. Ett tryck på en knapp får en ljudeffektmodul eller en trumma att spela en gång.

## complete

Modulen spelar en gång när du trycker på knappen. Medan knappen är uppe håller ett svagt motstånd inuti modulen TRIG på 0 V. När du trycker på knappen kopplas TRIG till +, så den går hög, och modulen startar sitt ljud. En ringklocka, en trumma, en bastrumpad eller en lasermodul fungerar alla på samma sätt.

## step:add-module

Lägg till en **triggad ljudmodul**. En **Ljudeffektmodul** är en bra början. En **Ringklocka**, en **Trummodul**, en **Bastrumpad** eller en **Laserljudmodul** går också bra. Dess VCC-ben går till den röda kabeln och dess GND-ben till den svarta kabeln. Låt dess TRIG-ben stå i en egen kolumn tills vidare.

## step:add-button

Lägg till en **tryckknapp** från den röda kabeln till modulens TRIG-ben. Tryck på **Kör**, markera sedan knappen och använd **Tryck och håll**.

## hint:needs-module

Dra en **triggad ljudmodul** från lådan **Delar**.

## hint:short-circuit

Plussidan och minussidan är kopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:module-power

Modulens VCC-ben måste dela kolumn med den röda kabeln.

## hint:module-ground

Modulens GND-ben måste dela kolumn med den svarta kabeln.

## hint:needs-button

Dra en **tryckknapp** från lådan **Delar**.

## hint:trigger-low

Triggern är fortfarande låg. Håll ner knappen med **Tryck och håll** och kontrollera att den kopplar + till TRIG-benet.

## deeper:edge-trigger

De här modulerna startar på den stigande flanken, i det ögonblick TRIG går från låg till hög. Sedan spelar de till slutet, även om du släpper direkt. Det svaga motståndet inuti håller TRIG på 0 V, så ingången aldrig flyter och modulen aldrig spelar av sig själv.
