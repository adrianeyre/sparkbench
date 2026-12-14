## title

Gleichrichten und glätten

## summary

Ein Funktionsgenerator schwingt in beide Richtungen. Ein Brückengleichrichter und ein Kondensator machen daraus eine gleichmäßige Spannung.

## complete

Die Brücke ließ das Schwingen des Generators in eine Richtung fließen, und der Kondensator füllte die Lücken zwischen den Buckeln. Nur eine kleine Restwelligkeit bleibt, also leuchtet die LED gleichmäßig.

## step:add-bridge

Die Quelle ist ein **Funktionsgenerator**. Seine Spannung schwingt 50-mal pro Sekunde zwischen + und −. Setze einen **Brückengleichrichter** ein. Seine zwei **~**-Beinchen gehen an den roten und den schwarzen Draht. Sein **+**-Beinchen geht an den Widerstand.

## step:add-led

Setze die **LED** vom Widerstand zum **−**-Beinchen der Brücke, das lange Beinchen am Widerstand. Drücke **Start**. Sie leuchtet, aber sie flackert ein bisschen, 100-mal pro Sekunde.

## step:add-capacitor

Setze einen **Elektrolytkondensator** über das **+**- und das **−**-Beinchen der Brücke. Sein langes Beinchen, mit **+** markiert, geht an das **+**-Beinchen der Brücke. Stelle seine **Kapazität** auf 470 µF. Drücke **Start**. Die Spannung bleibt jetzt zwischen den Buckeln oben.

## hint:needs-generator

Die Quelle sollte ein Funktionsgenerator sein. Lass ihn, wie er ist.

## hint:needs-bridge

Ziehe einen Brückengleichrichter aus der Schublade **Bauteile** auf die Platine.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:ac-not-joined

Die zwei mit ~ markierten Beinchen nehmen die schwingende Spannung auf: eines an den roten Draht, eines an den schwarzen Draht.

## hint:dc-not-to-resistor

Das +-Beinchen der Brücke muss sich eine Spalte mit dem Widerstand teilen.

## hint:led-not-in-place

Die LED geht vom Widerstand zum −-Beinchen der Brücke: langes Beinchen am Widerstand.

## hint:keep-running

Lass **Start** einen Moment weiterlaufen.

## hint:led-dark

Die LED bleibt dunkel. Steckt sie richtig herum?

## hint:needs-capacitor

Ziehe einen Elektrolytkondensator aus der Schublade **Bauteile** auf die Platine.

## hint:capacitor-not-in-place

Der Kondensator kommt über das + und − Beinchen der Brücke, sein +-Beinchen am +-Beinchen der Brücke.

## hint:not-smooth

Die Spannung fällt zwischen den Buckeln noch tief ab. Sitzt der Kondensator an der richtigen Stelle?

## deeper:ripple

Ohne den Kondensator fällt der Ausgang der Brücke 100-mal pro Sekunde auf null. Der Kondensator speichert bei jeder Spitze Ladung und gibt sie in den Lücken zurück. Ein größerer Kondensator ergibt eine kleinere Restwelligkeit. Eine Brücke verliert etwa 1,4 V, weil jedes Mal zwei Dioden leiten.
