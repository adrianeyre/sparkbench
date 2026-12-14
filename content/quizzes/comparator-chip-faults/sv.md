## title

Fel på komparatorchip

## summary

Varje komparator borde dra sin utgång låg och tända lysdioden. Hitta vad som hindrar den.

## question:lm2903-unpowered

Lysdioden förblir mörk. Vilken kabel sitter på fel ställe?

## hint:lm2903-unpowered

Ett chip behöver ström på sitt matningsstift. Följ det till +-skenan.

## explain:lm2903-unpowered

Kabeln till LM2903:s matningsstift sitter en kolumn bredvid. Utan ström kan den inte dra sin utgång låg.

## question:lm2903-led-backwards

LM2903 drar lågt, men lysdioden förblir mörk. Vad är fel?

## hint:lm2903-led-backwards

Åt vilket håll ska lysdioden vetta, mellan + och utgången?

## explain:lm2903-led-backwards

Lysdioden sitter åt fel håll, så den blockerar strömmen in i utgången.

## question:lm2901-reference

Lysdioden förblir mörk. Vilket motstånd har fel värde?

## hint:lm2901-reference

+-ingången måste ligga under −-ingången. Vilket motstånd bestämmer +-ingången?

## explain:lm2901-reference

Det nedre motståndet på +-ingången är 47 kΩ, inte 4,7 kΩ. Det lyfter +-ingången över −-ingången, så LM2901:s utgång förblir av.

## question:lm2901-unpowered

Lysdioden förblir mörk. Vilken kabel sitter på fel ställe?

## hint:lm2901-unpowered

Chippets stift 3 är dess matning.

## explain:lm2901-unpowered

Kabeln till stift 3 sitter en kolumn bredvid, så LM2901 har ingen ström.
