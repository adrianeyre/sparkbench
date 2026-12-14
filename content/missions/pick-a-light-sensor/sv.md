## title

Välj en ljussensor

## summary

En LDR släpper igenom mer ström ju starkare ljuset är. Använd vilken LDR som helst för att få en lysdiod att lysa i dagsljus.

## complete

Din LDR fungerar som en ljusströmbrytare. I mörker har den mycket högt motstånd, så nästan ingen ström når lysdioden. I starkt ljus faller motståndet till några hundra ohm, och lysdioden lyser. En GL5516 och en GL5539 gör samma jobb, men GL5539 börjar på ett högre motstånd.

## step:add-ldr

Lägg till en **LDR**. Vilken som helst duger: **Ljussensor (LDR)**, **LDR (GL5516)** eller **LDR (GL5539)**. Det ena benet sitter vid den röda kabeln och det andra vid motståndet på 330 Ω. Tryck på **Kör**, markera sedan LDR:n och ställ in dess **Ljusnivå** på 1 lx, som om det vore natt. Lysdioden förblir mörk.

## step:shine-light

Nu är det dag. Markera LDR:n och höj dess **Ljusnivå** till 1000 lx. Lysdioden lyser.

## tip:shine-light

Markera LDR:n och skjut sedan **Ljusnivå** uppåt medan Kretsen kör.

## hint:needs-ldr

Dra en **LDR** från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:ldr-not-in-loop

LDR:n, motståndet och lysdioden måste bilda en enda slinga från den röda kabeln till den svarta kabeln. Sätt det ena LDR-benet vid den röda kabeln och det andra vid motståndet.

## hint:led-dark

Lysdioden lyser, men den ska vara mörk. Markera LDR:n och ställ in **Ljusnivå** på 1 lx.

## hint:too-bright

Lysdioden lyser, men den ska vara mörk. Markera LDR:n och ställ in **Ljusnivå** på 1 lx.

## hint:led-lit

Lysdiodens ström är inte rätt än.

## hint:still-dark

Lysdioden är fortfarande mörk. Markera LDR:n och höj **Ljusnivå** medan Kretsen kör.

## deeper:ldr-curve

En LDR är en bit material vars motstånd faller när mer ljus frigör fler laddningsbärare. Fallet är brant: tio gånger mer ljus minskar motståndet till ungefär en tredjedel eller en fjärdedel. En GL5516 är ungefär 7 kΩ vid 10 lx. En GL5539 är ungefär 50 kΩ vid 10 lx, så den behöver mer ljus innan lysdioden lyser.
