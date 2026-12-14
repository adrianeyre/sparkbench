## title

Välj en JK-vippa

## summary

Med J och K hållna höga växlar en JK-vippa vid varje klockflank.

## complete

Varje tryck växlade lysdioden: tänd, sedan släckt, sedan tänd igen. Med både J och K höga växlar JK-vippan. 74HCT112 och 74LS112 rymmer två sådana var.

## step:add-chip

En **tryckknapp** är redo att fungera som klocka. Lägg till ett **JK-vippa**-chip tvärs över klyftan i mitten, vid den. Vilken som helst duger: en 74HCT112 eller en 74LS112.

## step:add-led

Lägg till ett 330 Ω-**motstånd** och en röd **lysdiod** från Q-utgången till −sidan. Tryck på **Kör**. Tryck en gång på knappen med **Tryck och håll**. Lysdioden tänds. Tryck igen så slocknar den.

## hint:needs-chip

Dra JK-vippchippet från lådan **Delar** till klyftan i mitten.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:needs-led

Dra en lysdiod från lådan **Delar**.

## hint:did-not-toggle

Lysdioden är släckt. Tryck på klockknappen en gång och släpp. Det här chippet växlar när klockan faller, alltså när du släpper.

## deeper:toggle

En JK-vippa har två styringångar. J=1, K=0 sätter Q högt. J=0, K=1 sätter det lågt. J=1, K=1 får det att **växla**. Det här chippet reagerar när klockan faller från hög till låg.
