## title

Fel i logikchip

## summary

Räknare, vippor, buffertar och optokopplare har var sitt fel. Hitta det.

## question:counter-clear-high

Klockan blinkar, men räknarens lysdioder ändras aldrig. Vilken kabel är fel?

## hint:counter-clear-high

En räknares clear-ingång måste vara låg för att den ska räkna.

## explain:counter-clear-high

Den extra kabeln håller räknarens clear-ingång hög. En räknare som hålls i clear kan inte räkna: dess utgångar förblir låga.

## question:counter-unpowered

Klockan blinkar, men räknarens lysdioder förblir mörka. Vilken kabel är fel?

## hint:counter-unpowered

Stift 14 är chippets +matning.

## explain:counter-unpowered

Kabeln till stift 14 sitter en kolumn bredvid, så räknaren har ingen ström.

## question:flip-flop-no-feedback

Vippan ska blinka med sin lysdiod i halva klockhastigheten. Lysdioden förblir mörk. Vilken kabel är problemet?

## hint:flip-flop-no-feedback

Q̄-utgången är återkopplad till D-ingången.

## explain:flip-flop-no-feedback

Kabeln från D (stift 2) sitter utanför sin rad. Utan något på D växlar inte vippan.

## question:flip-flop-ground-wrong

Den gula klockan blinkar, men vippans lysdiod förblir mörk. Vilken kabel är fel?

## hint:flip-flop-ground-wrong

Stift 7 är chippets −matning.

## explain:flip-flop-ground-wrong

Kabeln från stift 7 går till +skenan. Båda matningsstiften ligger på +, så vippan har ingen ström.

## question:schmitt-nand-disabled

Den här Schmitt-NAND-blinkaren ska blinka med sin lysdiod. Lysdioden förblir mörk. Vilken del är fel inställd?

## hint:schmitt-nand-disabled

Brytaren aktiverar grinden.

## explain:schmitt-nand-disabled

Aktiveringsbrytaren är av. Med en ingång låg förblir NAND-utgången hög, så klockan går inte.

## question:buffer-unpowered

Sensorn läser ljust, men buffertens lysdiod förblir mörk. Vilken kabel är fel?

## hint:buffer-unpowered

Stift 1 är det här chippets +matning.

## explain:buffer-unpowered

Kabeln till stift 1 sitter en kolumn bredvid, så bufferten har ingen ström.

## question:buffer-led-backwards

Utgången på en 74HC4050-buffert är hög, men dess lysdiod förblir mörk. Vad är fel?

## hint:buffer-led-backwards

Kontrollera åt vilket håll lysdioden är vänd.

## explain:buffer-led-backwards

Lysdioden sitter åt fel håll, så ingen ström går igenom.

## question:opto-input-open

Brytaren är på, men optokopplarens lysdiod förblir mörk. Vilken kabel är problemet?

## hint:opto-input-open

Chippets inre lysdiod behöver en väg tillbaka till −.

## explain:opto-input-open

Kabeln från chippets katod (stift 2) till − sitter utanför sin rad. Den inre lysdioden har ingen återväg, så den lyser aldrig och ingenting korsar gapet.

## question:opto-weak-input

Brytaren är på, men den här 4N35:ans utgångslysdiod är nästan mörk. Vilken del har fel värde?

## hint:opto-weak-input

Läs av ingångsmotståndets värde.

## explain:opto-weak-input

Ingångsmotståndet är 1 MΩ, så bara några få µA flyter i chippets inre lysdiod. Nästan inget ljus korsar gapet.
