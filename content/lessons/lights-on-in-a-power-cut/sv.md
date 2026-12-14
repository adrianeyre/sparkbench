## title

Ljus vid strömavbrott

## summary

En batteribackup laddas från elnätet. När elnätet går ner håller batteriet ljuset tänt.

## overview

Vid ett **strömavbrott** går elnätet ner. Lampor, kylskåp och routrar stannar allihop.

En **batteribackup** löser det. Så länge det finns ström laddar den ett stort batteri. Batteriet driver en **växelriktare**, som gör nätström till lamporna.

När elnätet går ner ändras ingenting för lamporna. De har gått på batteriet hela tiden. Batteriet slutar bara laddas.

## components

- **Elnät**: 230 V växelspänning.
- **Batteribackup**: ett batteri på 24 V med laddare. Dess gröna lampa lyser medan den laddar.
- **Växelriktare**: gör om batteriets likström till nätström.
- **Lampa**: 60 W.

## circuit

Tryck på **Kör**. Lampan lyser, och den gröna laddlampan också.

Markera elnätet och avmarkera **Slå på**, som vid ett strömavbrott. Laddlampan slocknar, men lampan fortsätter lysa.

## maths

Lampan använder {{ lamp.wattage : W }}. Växelriktaren har 90 % verkningsgrad och använder 10 W själv, så batteriet ger:

$$ P_battery = (P_lamp + 10) / 0.9 = {{ (lamp.wattage + 10) / 0.9 : W }} $$

Ett batteri på 24 V och 100 Ah lagrar 2,4 kWh, så det kan hålla den här lampan tänd i många timmar.

## deeper:ups

En dators UPS (avbrottsfri kraft) fungerar så här. En "online"-UPS driver alltid sin last genom växelriktaren, så det blir inget avbrott alls när elnätet går ner. En billigare "standby"-UPS driver lasten från elnätet och kopplar över till sin växelriktare på några millisekunder när elnätet faller bort.
