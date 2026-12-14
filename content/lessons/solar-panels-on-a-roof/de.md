## title

Solarmodule auf dem Dach

## summary

Ein Dachmodul speist einen Wechselrichter, der die Lampen in einem Haus betreibt. Das Modul muss mehr Leistung liefern, als sie brauchen.

## overview

Solarmodule auf einem Dach zeigen zur Sonne. Jedes liefert bei voller Sonne bis zu etwa 300 W. Ein **Wechselrichter** macht aus ihrem Gleichstrom Netzwechselstrom für das Haus.

Der Wechselrichter ist nicht perfekt. Er verliert etwas Leistung als Wärme und braucht ein wenig, um selbst zu laufen. Also müssen die Module mehr liefern, als die Lampen und anderen Geräte brauchen.

Zieht eine Wolke vor die Sonne, liefern die Module weniger. Echte Häuser hängen auch am Stromnetz, das den Rest liefert.

## components

- **Solarmodul**: 300 W bei voller Sonne.
- **Wechselrichter**: etwa 90 % Wirkungsgrad, und er braucht selbst 10 W.
- **Zwei Lampen**: eine 100-W-Lampe in der Küche und eine 60-W-Lampe im Flur.

## circuit

Drücke **Start**. Beide Lampen leuchten. Wähle das Solarmodul aus, um seine Spannung und seinen Strom zu sehen.

Schiebe sein **Sonnenlicht** langsam herunter. Zuerst bleiben die Lampen an. Wenn das Modul nicht mehr genug Leistung liefern kann, sinkt seine Spannung, und der Wechselrichter stoppt.

## maths

Die Lampen brauchen {{ kitchen.wattage + hall.wattage : W }}. Der Wechselrichter braucht 10 W dazu und hat 90 % Wirkungsgrad, also muss das Modul liefern:

$$ P_panel = (P_lamps + 10) / 0.9 = {{ (kitchen.wattage + hall.wattage + 10) / 0.9 : W }} $$

Der Simulator misst {{ P(panel) }} vom Modul.

## deeper:mppt

Ein Modul liefert seine größte Leistung bei einer bestimmten Spannung, hier etwa 31 V: seinem Punkt maximaler Leistung. Echte Solar-Wechselrichter verschieben ständig ihre Eingangsspannung, um diesen Punkt zu finden, wenn sich das Licht ändert. Das heißt MPP-Tracking (MPPT). Module auf einem Dach sind oft in Strängen von zehn oder mehr verschaltet, also sieht der Wechselrichter mehrere hundert Volt.
