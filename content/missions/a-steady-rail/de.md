## title

Eine stabile Schiene

## summary

Ein Spannungsregler macht aus einer hohen, schwankenden Spannung eine stabile niedrigere. Baue eine Schiene aus einer 18-V-Quelle.

## complete

Der Regler hat 18 V auf eine stabile niedrigere Spannung gesenkt, und die LED hat damit geleuchtet. Ein 7805 liefert 5 V, ein 7812 liefert 12 V und ein AMS1117 liefert 3,3 V. Die überschüssige Spannung wird im Regler zu Wärme. Die zwei Kondensatoren glätten die Wellen.

## step:add-regulator

Die Quelle liefert 18 V. Setze einen **Spannungsregler** ein. Jeder geht, zum Beispiel der **7805**, der **7812** oder der **AMS1117**. Verbinde sein **IN**-Beinchen mit der +-Schiene und sein **GND**-Beinchen mit der −-Schiene. Lass **OUT** frei.

## step:add-lamp

Setze einen **Widerstand** und eine **rote LED** hinter das **OUT**-Beinchen. Stelle den Widerstand auf 1 kΩ. Das kurze Beinchen der LED kommt an die −-Schiene. Drücke **Start**. Die LED leuchtet, und der Ausgang liegt deutlich unter 18 V.

## step:add-capacitors

Setze zwei **63-V-Elektrolytkondensatoren** ein, um die Schiene zu glätten. 18 V wären zu viel für einen kleinen 16-V-Kondensator. Einen setzt du zwischen **IN** und **GND**, den anderen zwischen **OUT** und **GND**. Ihre langen Beinchen kommen an die höhere Spannung. Stelle den an **IN** auf 100 µF und den an **OUT** auf 1 µF. Drücke **Start**.

## hint:needs-regulator

Ziehe einen **Spannungsregler** aus der Schublade **Bauteile** auf die Platine.

## hint:input-not-wired

Das **IN**-Beinchen des Reglers muss an die +-Schiene.

## hint:ground-not-wired

Das **GND**-Beinchen des Reglers muss an die −-Schiene.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:needs-led

Setze eine **LED** hinter das **OUT**-Beinchen des Reglers.

## hint:output-voltage

Die Ausgangsspannung des Reglers stimmt nicht. Prüfe, ob alle drei Beinchen angeschlossen sind.

## hint:output-low

Es kommt kaum Spannung heraus. Prüfe, ob **IN** an der +-Schiene und **GND** an der −-Schiene liegt.

## hint:output-high

Der Ausgang ist so hoch wie die Quelle. Prüfe, ob **OUT** das Beinchen ist, das die LED speist.

## hint:led-current

Der Strom der LED stimmt nicht. Ist der Widerstand auf 1 kΩ gestellt?

## hint:led-dark

Die LED ist dunkel. Sitzt sie richtig herum und hängt sie am **OUT**-Beinchen?

## hint:needs-capacitors

Setze zwei **Kondensatoren** ein, einen auf jeder Seite des Reglers.

## hint:cap-not-wired

Das kurze Beinchen jedes Kondensators kommt an die −-Schiene.

## deeper:wasted-heat

Ein Linearregler verheizt, was er nicht braucht. Ein 7805 an 18 V senkt 13 V. Bei 100 mA Strom sind das 13 × 0,1 = 1,3 W Wärme. Deshalb verschwendet ein großer Spannungsabfall Energie und wird heiß.

## deeper:dropout

Ein Regler braucht am Eingang etwas mehr als am Ausgang, um zu arbeiten. Ein 7805 braucht etwa 7 V am Eingang. Low-Dropout-Regler wie der LM2940, LP2950 und AMS1117 kommen mit viel weniger aus.
