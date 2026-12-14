## title

Fouten in logicachips

## summary

Tellers, flipflops, buffers en optocouplers hebben elk één fout. Vind hem.

## question:counter-clear-high

De klok knippert, maar de leds van de teller veranderen nooit. Welke draad is fout?

## hint:counter-clear-high

De clear-ingang van een teller moet laag blijven om te tellen.

## explain:counter-clear-high

De extra draad houdt de clear-ingang van de teller hoog. Een teller die in clear wordt gehouden kan niet tellen: zijn uitgangen blijven laag.

## question:counter-unpowered

De klok knippert, maar de leds van de teller blijven donker. Welke draad is fout?

## hint:counter-unpowered

Pin 14 is de +voeding van de chip.

## explain:counter-unpowered

De draad naar pin 14 zit een kolom ernaast, dus de teller heeft geen stroom.

## question:flip-flop-no-feedback

De flipflop zou zijn led op de halve kloksnelheid moeten laten knipperen. De led blijft donker. Welke draad is het probleem?

## hint:flip-flop-no-feedback

De Q̄-uitgang is teruggekoppeld naar de D-ingang.

## explain:flip-flop-no-feedback

De draad van D (pin 2) zit buiten zijn rij. Met niets op D wisselt de flipflop niet.

## question:flip-flop-ground-wrong

De gele klok knippert, maar de led van de flipflop blijft donker. Welke draad is fout?

## hint:flip-flop-ground-wrong

Pin 7 is de −voeding van de chip.

## explain:flip-flop-ground-wrong

De draad van pin 7 gaat naar de +rail. Beide voedingspinnen zitten op +, dus de flipflop heeft geen stroom.

## question:schmitt-nand-disabled

Deze Schmitt-NAND-knipperaar zou zijn led moeten laten knipperen. De led blijft donker. Welk onderdeel staat verkeerd ingesteld?

## hint:schmitt-nand-disabled

De schakelaar schakelt de poort in.

## explain:schmitt-nand-disabled

De inschakelschakelaar staat uit. Met één ingang laag blijft de NAND-uitgang hoog, dus de klok loopt niet.

## question:buffer-unpowered

De sensor leest licht, maar de led van de buffer blijft donker. Welke draad is fout?

## hint:buffer-unpowered

Pin 1 is de +voeding van deze chip.

## explain:buffer-unpowered

De draad naar pin 1 zit een kolom ernaast, dus de buffer heeft geen stroom.

## question:buffer-led-backwards

De uitgang van een 74HC4050-buffer is hoog, maar zijn led blijft donker. Wat is er mis?

## hint:buffer-led-backwards

Controleer welke kant de led op wijst.

## explain:buffer-led-backwards

De led zit verkeerd om, dus er gaat geen stroom doorheen.

## question:opto-input-open

De schakelaar staat aan, maar de led van de optocoupler blijft donker. Welke draad is het probleem?

## hint:opto-input-open

De binnenste led van de chip heeft een weg terug naar − nodig.

## explain:opto-input-open

De draad van de kathode van de chip (pin 2) naar − zit buiten zijn rij. De binnenste led heeft geen terugweg, dus hij gaat nooit branden en er steekt niets de kloof over.

## question:opto-weak-input

De schakelaar staat aan, maar de uitgangsled van deze 4N35 is bijna donker. Welk onderdeel heeft de verkeerde waarde?

## hint:opto-weak-input

Lees de waarde van de ingangsweerstand af.

## explain:opto-weak-input

De ingangsweerstand is 1 MΩ, dus er loopt maar een paar µA door de binnenste led van de chip. Er steekt bijna geen licht de kloof over.
