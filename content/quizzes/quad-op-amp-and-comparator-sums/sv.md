## title

Summor med quad-op-förstärkare och komparator

## summary

TL074 följer LM324:s regler. LM2903 och LM2901 drar sina utgångar låga.

## question:tl074-follower

En op-förstärkare i en TL074 är en följare. Dess ingång kommer från 10 kΩ över 20 kΩ på 9 V. Vilken spänning är det på dess utgång (stift 1)?

## explain:tl074-follower

Ingången är två tredjedelar av 9 V: 6 V. Följaren kopierar den, så utgången är 6 V.

## question:tl074-gain-load

En op-förstärkare i en TL074 har en förstärkning på 2 och en ingång på 1,5 V. Vilken ström flyter genom en last på 2,2 kΩ på dess utgång?

## explain:tl074-gain-load

Utgången är 2 × 1,5 V = 3 V. Lasten för 3 V ÷ 2200 Ω, ungefär 1,4 mA.

## question:lm2903-plus

En LM2903:s +-ingång kommer från 10 kΩ över 4,7 kΩ, på 9 V. Vilken spänning är det på dess +-ingång?

## explain:lm2903-plus

4,7 kΩ får 4,7 ÷ 14,7 av 9 V, vilket är ungefär 2,9 V.

## question:lm2903-led

LM2903:s +-ingång (2,9 V) ligger under dess −-ingång (4,5 V), så dess utgång drar lågt. En gul lysdiod och 1 kΩ hänger från +9 V till utgången. Vilken ström flyter genom lysdioden?

## explain:lm2903-led

En låg utgång fungerar som en strömbrytare till −. Motståndet får ungefär 9 − 1,8 = 7,2 V, så 7,2 V ÷ 1000 Ω är ungefär 7,2 mA.

## question:lm2901-led

En LM2901 är kopplad på samma sätt, med sin gröna lysdiod på 470 Ω. Dess utgång drar lågt. Vilken ström flyter genom lysdioden?

## explain:lm2901-led

Motståndet får ungefär 9 − 2 = 7 V, så 7 V ÷ 470 Ω är ungefär 15 mA.

## question:lm2901-resistor

När LM2901:s utgång är låg, vilken spänning ligger över lysdiodens motstånd på 470 Ω?

## explain:lm2901-resistor

Den gröna lysdioden tar ungefär 2 V av de 9 V, och den låga utgången tar nästan ingenting. Motståndet får ungefär 7 V.
