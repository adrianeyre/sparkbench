## title

Eine Piezoscheibe auswählen

## summary

Eine Piezoscheibe braucht fast keinen Strom. Ein 555-Timer kann einen Piezo-Hochtöner oder eine große Piezoscheibe ganz ohne Transistor antreiben.

## complete

Beide Scheiben klingen am Ausgang des Timers. Eine Piezoscheibe ist ein Kristall, der sich biegt, wenn sich die Spannung ändert, also braucht sie fast keinen Strom. Die große Scheibe hat mehr Kristall und gibt einen tieferen, lauteren Ton als der Hochtöner.

## step:add-piezo

Der 555-Timer ist bereit. Füge eine **Piezoscheibe** vom Ausgang des Timers (Pin 3) zur −-Schiene hinzu. Ein **Piezo-Hochtöner** ist ein guter Anfang. Drücke **Start**.

## step:add-second

Füge eine **große Piezoscheibe** neben der ersten hinzu, mit den Anschlüssen in denselben zwei Spalten. Beide Scheiben teilen sich das Signal des Timers. Drücke **Start**.

## hint:needs-piezo

Ziehe eine **Piezoscheibe**, zum Beispiel einen Piezo-Hochtöner, aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:piezo-not-on-output

Der +-Anschluss der Scheibe muss mit Pin 3 des Timers in einer Spalte liegen.

## hint:piezo-not-to-minus

Der −-Anschluss der Scheibe muss zur −-Schiene gehen.

## hint:keep-running

Lass die Schaltung noch etwas länger laufen.

## hint:no-sound

Die Scheibe bekommt nie eine hohe Spannung. Prüfe, ob sie an Pin 3 sitzt.

## hint:stuck-on

Die Spannung der Scheibe fällt nie ab. Prüfe den Kondensator des Timers.

## hint:needs-second

Ziehe eine zweite **Piezoscheibe** aus der Schublade **Bauteile**.

## hint:discs-not-parallel

Die beiden Scheiben müssen dieselben zwei Spalten teilen.

## hint:second-not-to-minus

Der −-Anschluss der zweiten Scheibe muss ebenfalls die −-Schiene erreichen.

## deeper:a-tiny-capacitor

Eine Piezoscheibe verhält sich wie ein kleiner Kondensator, der sich auch biegt. Die große Scheibe hat etwa 60 nF, der Hochtöner weniger. Der 555 lädt und entlädt diese Kapazität, also fließt nur ein winziger Strom. Darum braucht man keinen Transistor.
