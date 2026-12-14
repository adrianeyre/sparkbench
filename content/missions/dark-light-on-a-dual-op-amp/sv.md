## title

Mörkerljus med en dubbel op-förstärkare

## summary

Vilken dubbel op-förstärkare som helst kan fungera som komparator. Använd en för att tända en lysdiod när en ljussensor ser mörker.

## complete

Ditt mörkerljus fungerar. Op-förstärkaren har ingen återkoppling, så den frågar bara vilken ingång som är högst. När ljussensorns sida stiger över rattens sida hoppar utgången högt och lysdioden tänds. En LM358, TL072, NE5532, MCP6002 eller LM2904 skulle alla klara det här jobbet.

## step:add-op-amp

Det här kortet går på 5 V. Lägg till en **dubbel op-förstärkare**. En **LM358** är en bra början. En **TL072**, **NE5532**, **MCP6002** eller **LM2904** går också bra. Räkna stiften från skåran: stift 8 går till den röda kabeln och stift 4 till den svarta. Stift 3 (+) går vid ljussensorn. Stift 2 (−) går vid rattens mittben. Tryck på **Kör**.

## step:add-led

Lägg till en **lysdiod** från 330 Ω-motståndet till den svarta kabeln. Dess långa ben vetter mot motståndet. Tryck på **Kör**. Rummet är ljust, så lysdioden är släckt. Markera ljussensorn och skjut **Ljusnivå** ner till 1 lux.

## hint:needs-op-amp

Dra en dubbel op-förstärkare från lådan **Delar**. En LM358 är ett bra val.

## hint:short-circuit

Plussidan och minussidan är kopplade direkt. Ta bort kabeln som kopplar ihop dem.

## hint:no-power

Stift 8 måste dela kolumn med den röda kabeln. Stift 4 måste dela kolumn med den svarta kabeln.

## hint:plus-not-on-sensor

Stift 3 (+-ingången på den första op-förstärkaren) måste dela kolumn med ljussensorn.

## hint:minus-not-on-knob

Stift 2 (−-ingången på den första op-förstärkaren) måste dela kolumn med rattens mittben.

## hint:led-not-on-output

Motståndet och lysdioden måste bilda en kedja från stift 1, utgången, till den svarta kabeln. Lysdiodens långa ben vetter mot motståndet.

## hint:led-current

Lysdioden gör inte som den ska ännu.

## hint:still-bright

Lysdioden är mörk. Gör det mörkt: markera ljussensorn och sänk **Ljusnivå** medan kretsen går.

## deeper:low-supply

Alla dubbla op-förstärkare här har samma åtta ben, så de kan bytas fritt. Kontrollera ändå matningen. MCP6002 är en 5,5 V-komponent. Den skulle ta skada av 9 V. Det är därför det här kortet går på 5 V, vilket alla accepterar. MCP6002 kan också svänga sin utgång nästan hela vägen ut till varje skena. En LM358 eller LM2904 slutar ungefär 1,5 V under matningen.
