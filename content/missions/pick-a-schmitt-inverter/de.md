## title

Einen Schmitt-Inverter auswählen

## summary

Irgendein Schmitt-Inverter, ein Widerstand und ein Kondensator ergeben einen gleichmäßigen Blinker.

## complete

Der Schmitt-Inverter erzeugt einen Takt. Der Kondensator lädt sich über den Widerstand auf, bis das Gatter kippt, und entlädt sich dann darüber, bis das Gatter zurückkippt. Der 74HCT14, der 74LS14 und der CD40106 machen das alle.

## step:add-chip

Eine gelbe **LED** ist am Ausgang des Gatters bereit. Füge einen **Schmitt-Inverter**-Chip über die mittlere Lücke neben der LED. Jeder geht: ein 74HCT14, ein 74LS14 oder ein CD40106.

## step:add-timing

Füge einen 47-kΩ-**Widerstand** vom Ausgang des Gatters zurück an seinen Eingang hinzu. Füge dann einen 10-µF-**Kondensator** vom Eingang zur −-Seite hinzu, mit dem +-Bein am Eingang. Drücke **Start** und sieh der LED beim Blinken zu.

## hint:needs-gate

Ziehe den Schmitt-Inverter-Chip aus der Schublade **Bauteile** in die mittlere Lücke.

## hint:short-circuit

Die Seiten + und − sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:needs-resistor

Ziehe einen Widerstand aus der Schublade **Bauteile**.

## hint:needs-capacitor

Ziehe einen Kondensator aus der Schublade **Bauteile**.

## hint:cap-not-on-input

Das +-Bein des Kondensators muss mit dem Eingang des Gatters (Pin 1) verbunden sein.

## hint:cap-minus

Das −-Bein des Kondensators muss mit der −-Seite verbunden sein.

## hint:keep-running

Lass es ein paar Sekunden laufen, damit du es blinken siehst.

## hint:never-on

Die LED ist noch nicht angegangen. Prüfe, wie herum sie sitzt und ob der Chip Strom hat.

## hint:never-off

Die LED bleibt an. Ist der Kondensator auf 10 µF und der Widerstand auf 47 kΩ gestellt, und verbindet der Widerstand den Ausgang mit dem Eingang?

## deeper:hysteresis

Jedes Schmitt-Gatter hat zwei Schaltschwellen mit einem Abstand dazwischen. Dieser Abstand verhindert, dass der Ausgang flattert. Er macht es möglich, dass ein Gatter, ein Widerstand und ein Kondensator einen sauberen Takt erzeugen. Größere Werte ergeben ein langsameres Blinken.
