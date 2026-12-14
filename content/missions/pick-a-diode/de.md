## title

Wähle eine Diode

## summary

Viele Dioden lassen Strom nur in eine Richtung durch. Setze eine vor eine LED und sieh, was sie kostet.

## complete

Die Diode ließ die LED leuchten und verbrauchte etwas von der Spannung der Batterie. Silizium-Dioden wie die 1N4004, 1N4007 und 1N914 brauchen etwa 0,7 V. Schottky-Dioden und die Germaniumdiode brauchen weniger. Wäre die Batterie falsch herum eingesetzt, würde jede von ihnen sie sperren.

## step:add-diode

Ein 470-Ω-Widerstand und eine LED sind auf der Platine. Setze eine **Diode** vom roten Draht zum Widerstand, mit dem Streifen zum Widerstand hin. Eine **1N4007** ist ein guter Anfang. Eine **1N4004**, **1N914**, **UF4007**, **Schottky-Diode** oder **Germaniumdiode** geht auch.

## step:light-led

Setze die **LED** hinter den Widerstand, mit dem langen Beinchen am Widerstand und dem kurzen Beinchen an −. Drücke **Start**. Die LED leuchtet, und die Diode verbraucht etwas von der Spannung.

## hint:needs-diode

Ziehe eine Diode aus der Schublade **Bauteile** auf die Platine. Jede Art geht.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:diode-not-in-place

Die Diode muss von + zum Widerstand zeigen: ihr Streifen (die Kathode) am Widerstand.

## hint:needs-led

Ziehe eine LED aus der Schublade **Bauteile** auf die Platine.

## hint:led-not-in-place

Diode, Widerstand und LED müssen einen Kreis bilden: +, Diode, Widerstand, LED, −.

## hint:led-current

Der LED-Strom stimmt noch nicht.

## hint:led-dark

Die LED ist dunkel. Prüfe, ob Diode und LED richtig herum sitzen.

## hint:diode-drop

Die Spannung an der Diode ist nicht so, wie wir es erwarten.

## hint:diode-backwards

Die Diode leitet nicht. Ihr Streifen (die Kathode) muss zum Widerstand zeigen, weg von der Batterie.

## hint:diode-too-much

Die Diode verbraucht viel zu viel Spannung. Sitzt sie richtig herum?

## deeper:diode-families

Eine Silizium-Gleichrichterdiode (1N4004, 1N4007) braucht etwa 0,7 V und ist für Leistung gemacht. Eine kleine Signaldiode (1N914) braucht etwa genauso viel, schaltet aber schneller. Eine schnelle Diode (UF4007) schaltet noch schneller. Eine Schottky-Diode (1N5822, BAT85) verschwendet nur etwa 0,2 bis 0,4 V und eignet sich daher für niedrige Spannungen. Eine Germaniumdiode braucht etwa 0,3 V. Alle sperren den Strom in der falschen Richtung.
