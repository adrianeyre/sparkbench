## title

Wie ein Thermostat funktioniert

## summary

Ein Thermostat schaltet eine Heizung aus, wenn es warm genug ist, und wieder ein, wenn es abkühlt.

## overview

Eine Heizung allein wird immer heißer. Ein **Thermostat** verhindert das. Es ist ein Schalter, der die Temperatur fühlt.

Darin steckt ein **Bimetallstreifen**: zwei Metalle, die aufeinanderkleben. Ein Metall dehnt sich bei Wärme stärker aus als das andere, also biegt sich der Streifen. Biegt er sich weit genug, zieht er die Kontakte auseinander, und die Heizung geht aus. Kühlt er ab, wird er wieder gerade, und die Kontakte schließen sich.

So klickt die Heizung an und aus, und die Temperatur bleibt nahe an der **Solltemperatur**.

## components

- **Netzanschluss**: 230 V Wechselstrom, mit braunem Außenleiter und blauem Neutralleiter.
- **Thermostat**: auf 60 °C eingestellt. Es sitzt auf der Heizung und fühlt deren Temperatur.
- **Heizelement**: 1000 W. Allein würde es 100 °C erreichen.

## circuit

Drücke **Start** und wähle das Heizelement aus. Sieh zu, wie seine Temperatur steigt.

Bei etwa 60 °C klickt das Thermostat auf, und das Element kühlt ein wenig ab. Dann klickt es zu, und das Element wird wieder wärmer. Wähle das Thermostat aus, um seine Kontakte zu sehen.

Stelle seine **Solltemperatur** auf 40 °C. Jetzt pendelt sich das Element bei etwa 40 °C ein.

## maths

Das Element wird zuerst schnell warm, dann langsamer. Bliebe es an, würde es {{ heater.maxTemperature : °C }} erreichen. Nach einer Zeit t hat es:

$$ T = T_max − (T_max − 20) / e^(t / τ) $$

τ ist seine **Aufheizzeit**, {{ heater.warmUpTime : s }}. Das Thermostat öffnet bei der Solltemperatur plus der halben Schaltdifferenz und schließt bei ihr minus der halben Schaltdifferenz:

$$ T_open = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

$$ T_close = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:hysteresis

Der Abstand zwischen den beiden Schaltpunkten heißt **Schaltdifferenz** oder Hysterese. Ohne sie würden die Kontakte genau am Sollwert viele Male pro Sekunde flattern und verschleißen. Ein größerer Abstand bedeutet weniger Klicks, aber stärkere Temperaturschwankungen. Raumthermostate nutzen etwa 0,5 °C, ein Backofen vielleicht 10 °C.
