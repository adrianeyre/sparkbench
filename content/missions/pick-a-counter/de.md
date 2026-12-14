## title

Wähle einen Binärzähler

## summary

Ein Binärzähler zählt die Takte einer Uhr und zeigt den Stand auf vier LEDs an.

## complete

Der Zähler hat bei jedem Takt eins addiert. Die vier LEDs zeigen den Stand binär an, 1, 2, 4 und 8. Der 74HC393, der 74HCT393 und der 74LS393 zählen alle gleich.

## step:add-chip

Ein 555-Timer macht einen langsamen Takt, etwa zwei Takte pro Sekunde. Füge einen **Binärzähler**-Chip über die mittlere Lücke daneben hinzu. Jeder geht: ein 74HC393, ein 74HCT393 oder ein 74LS393.

## step:add-leds

Füge die vier **LEDs** hinzu, jede mit ihrem 330-Ω-**Widerstand**, von den vier Ausgängen des Zählers zur −-Seite. Drücke **Start**. Die grüne LED, das niedrigste Bit, blinkt bei jedem Takt. Die anderen blinken langsamer.

## hint:needs-chip

Ziehe den Zähler-Chip aus der Schublade **Bauteile** in die mittlere Lücke.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:needs-leds

Ziehe vier LEDs aus der Schublade **Bauteile**.

## hint:keep-running

Lass es ein paar Sekunden laufen, um die LEDs blinken zu sehen.

## hint:never-on

Eine LED ist noch nicht angegangen. Prüfe, wie herum jede LED eingesetzt ist.

## hint:never-off

Eine LED bleibt an. Prüfe, dass jede mit ihrem eigenen Zählerausgang verbunden ist.

## deeper:binary

Jeder Ausgang schaltet mit halber Geschwindigkeit des vorherigen um. Lies die LEDs als 1, 2, 4 und 8, und das Muster zählt von 0 bis 15 und fängt dann von vorn an.
