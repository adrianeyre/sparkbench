## title

Spela på ett klaviatur

## summary

En klaviaturmodul har åtta tangenter. Koppla en knapp från + till ett tangentben, så spelar den tangenten sin ton.

## complete

Att trycka på en knapp kopplar dess tangentben till +, och modulen spelar den tonen. K1 spelar C och K3 spelar E. Ett svagt motstånd inuti varje tangent håller den på 0 V tills du trycker. Koppla alla åtta tangenter så har du ett litet piano.

## step:add-keyboard

Lägg till en **klaviaturmodul**. Dess VCC-ben går till den röda kabeln och dess GND-ben till den svarta kabeln. Tangentbenen kan än så länge sitta i varsin kolumn.

## step:add-c-key

Lägg till en **tryckknapp** från den röda kabeln till klaviaturens **K1**-ben. Tryck på **Kör**, markera sedan knappen och använd **Tryck och håll**. Modulen spelar C.

## step:add-e-key

Lägg till en andra **tryckknapp** från den röda kabeln till **K3**-benet. Tryck på **Kör** och håll den här knappen: modulen spelar E.

## hint:needs-keyboard

Dra en **klaviaturmodul** från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:keyboard-power

Modulens VCC-ben måste dela kolumn med den röda kabeln.

## hint:keyboard-ground

Modulens GND-ben måste dela kolumn med den svarta kabeln.

## hint:needs-c-button

Dra en **tryckknapp** från lådan **Delar**.

## hint:c-key-low

K1-tangenten är fortfarande låg. Håll ner knappen med **Tryck och håll** och kontrollera att den kopplar + till K1.

## hint:needs-e-button

Dra en andra **tryckknapp** från lådan **Delar**.

## hint:e-key-low

K3-tangenten är fortfarande låg. Håll ner den andra knappen och kontrollera att den kopplar + till K3.

## deeper:eight-keys

De åtta tangenterna spelar C, D, E, F, G, A, B och högt C. Markera modulen och ändra **Oktav** för att spela högre eller lägre. Tryck på två tangenter samtidigt så spelar modulen bara en ton, som en enkel synt gör.
