## title

Sommen met quad-op-amps en comparatoren

## summary

De TL074 volgt de regels van de LM324. De LM2903 en de LM2901 trekken hun uitgangen laag.

## question:tl074-follower

Eén op-amp in een TL074 is een volger. Zijn ingang komt van 10 kΩ boven 20 kΩ op 9 V. Wat is de spanning op zijn uitgang (pin 1)?

## explain:tl074-follower

De ingang is twee derde van 9 V: 6 V. De volger kopieert hem, dus de uitgang is 6 V.

## question:tl074-gain-load

Een op-amp in een TL074 heeft een versterking van 2 en een ingang van 1,5 V. Welke stroom loopt er door een belasting van 2,2 kΩ op zijn uitgang?

## explain:tl074-gain-load

De uitgang is 2 × 1,5 V = 3 V. De belasting voert 3 V ÷ 2200 Ω, ongeveer 1,4 mA.

## question:lm2903-plus

De +-ingang van een LM2903 komt van 10 kΩ boven 4,7 kΩ, op 9 V. Wat is de spanning op zijn +-ingang?

## explain:lm2903-plus

De 4,7 kΩ krijgt 4,7 ÷ 14,7 van 9 V, dat is ongeveer 2,9 V.

## question:lm2903-led

De +-ingang van de LM2903 (2,9 V) ligt onder zijn −-ingang (4,5 V), dus zijn uitgang trekt laag. Een gele led en 1 kΩ hangen van +9 V naar de uitgang. Welke stroom loopt er door de led?

## explain:lm2903-led

Een lage uitgang werkt als een schakelaar naar −. De weerstand krijgt ongeveer 9 − 1,8 = 7,2 V, dus 7,2 V ÷ 1000 Ω is ongeveer 7,2 mA.

## question:lm2901-led

Een LM2901 is op dezelfde manier opgezet, met zijn groene led op 470 Ω. Zijn uitgang trekt laag. Welke stroom loopt er door de led?

## explain:lm2901-led

De weerstand krijgt ongeveer 9 − 2 = 7 V, dus 7 V ÷ 470 Ω is ongeveer 15 mA.

## question:lm2901-resistor

Als de uitgang van de LM2901 laag is, wat is dan de spanning over de weerstand van 470 Ω van de led?

## explain:lm2901-resistor

De groene led neemt ongeveer 2 V van de 9 V, en de lage uitgang neemt bijna niets. De weerstand krijgt ongeveer 7 V.
