## title

Välj en D-vippa

## summary

En D-vippa kopierar en brytare bara när du trycker på klockknappen och minns den sedan.

## complete

D-vippan lagrade en bit. Brytaren sa vad som skulle sparas, och klockknappen sa när. 74HCT74 och 74LS74 rymmer två av dessa var.

## step:add-chip

En **vippbrytare** (på) och en **tryckknapp** är klara. Lägg till ett **D-vippa**-chip över mittgapet, bredvid dem. Vilket som helst duger: en 74HCT74 eller en 74LS74, eller 74HC74.

## step:add-led

Lägg till ett 330 Ω-**motstånd** och en grön **lysdiod** från Q-utgången till −-sidan. Tryck på **Kör**. Knacka på knappen med **Tryck och håll** och släpp. Lysdioden tänds och förblir tänd.

## hint:needs-chip

Dra D-vippa-chippet från lådan **Delar** till mittgapet.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:needs-led

Dra en lysdiod från lådan **Delar**.

## hint:bit-not-stored

Lysdioden är släckt. Är databrytaren på? Knacka en gång på klockknappen och släpp.

## deeper:edge

En D-vippa kopierar D till Q bara i det ögonblick klockan stiger. Resten av tiden ignorerar den D. Så behåller den en bit.
