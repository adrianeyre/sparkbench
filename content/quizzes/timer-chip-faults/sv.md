## title

Fel på timerchip

## summary

Varje timerchip borde få en lysdiod att blinka. Hitta felet i varje krets.

## question:icm7555-reset

Lysdioden blinkar aldrig. Vilken kabel går till fel skena?

## hint:icm7555-reset

Stift 4 (reset) måste hållas högt för att timern ska gå.

## explain:icm7555-reset

Kabeln från stift 4 går till −-skenan. En låg reset stoppar ICM7555, och dess utgång förblir låg.

## question:tlc555-no-power

Lysdioden blinkar aldrig. Vilken kabel sitter på fel ställe?

## hint:tlc555-no-power

Stift 8 är chippets matning. Följ dess kabel.

## explain:tlc555-no-power

Kabeln till stift 8 sitter en kolumn bredvid, så TLC555 har ingen ström.

## question:lmc555-led-backwards

LMC555 går, men lysdioden lyser aldrig. Vad är fel?

## hint:lmc555-led-backwards

Kontrollera åt vilket håll lysdioden vetter.

## explain:lmc555-led-backwards

Lysdioden sitter åt fel håll, så den blockerar strömmen från utgången.

## question:icm7556-second-reset

Den gröna lysdioden blinkar, men den röda gör det aldrig. Vilken kabel går till fel skena?

## hint:icm7556-second-reset

Varje timer har sitt eget reset-stift: 4 och 10.

## explain:icm7556-second-reset

Stift 10 är kopplat till −, så ICM7556:s andra timer hålls i reset. Den första timern går fortfarande.

## question:icm7556-no-power

Ingen av lysdioderna blinkar. Vilken kabel sitter på fel ställe?

## hint:icm7556-no-power

Stift 14 är chippets matning.

## explain:icm7556-no-power

Kabeln till stift 14 sitter en kolumn bredvid, så ingen av timrarna har ström.
