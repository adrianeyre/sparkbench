## title

Jeder große Kondensator tut es

## summary

Lade einen großen Kondensator mit einem Taster auf und lass dann los. Er hält eine LED eine Weile an.

## complete

Die LED blieb an, nachdem du losgelassen hast. Jeder gepolte Kondensator kann so Ladung halten: ein gewöhnlicher, ein Elektrolytkondensator mit 63 V oder 6,3 V, ein Low-ESR-Typ, ein Tantalkondensator oder sogar ein Superkondensator. Prüfe zuerst die Spannungsangabe. Ein 6,3-V-Typ würde von 9 V beschädigt, deshalb läuft diese Schaltung mit 5 V.

## step:add-capacitor

Füge einen beliebigen **gepolten Kondensator** hinzu, wo die beiden Widerstände sich treffen. Ein **Elektrolytkondensator (63 V)** ist ein guter Start. Ein **Kondensator**, **Elektrolytkondensator (6,3 V)**, **Low-ESR-Kondensator**, **Tantalkondensator** oder **Superkondensator** geht auch. Sein +-Bein kommt an die Widerstände. Sein −-Bein (der Streifen) geht an −. Stelle seine **Kapazität** auf 1000 µF.

## step:add-led

Füge die **LED** nach dem zweiten Widerstand hinzu, mit dem langen Bein am Widerstand und dem kurzen Bein an −. Drücke **Start**. Wähle den Taster aus und halte **Gedrückt halten** ein paar Sekunden lang. Lass dann los. Die LED bleibt an und wird langsam schwächer.

## hint:needs-capacitor

Ziehe einen gepolten Kondensator aus der Schublade **Bauteile** auf das Board. Jede Art geht.

## hint:short-circuit

Die Plus- und die Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:capacitor-plus

Das +-Bein des Kondensators (das lange) muss mit dem Ende des ersten Widerstands in einer Spalte liegen.

## hint:capacitor-minus

Das −-Bein des Kondensators (am Streifen) muss mit der −-Schiene verbunden sein.

## hint:led-not-in-place

Die LED geht vom zweiten Widerstand nach −: langes Bein am Widerstand.

## hint:led-dark

Die LED ist dunkel. Halte den Taster länger gedrückt, um den Kondensator zu füllen, und lass dann los. Steht die **Kapazität** auf 1000 µF?

## deeper:ratings

Jeder Kondensator hat eine Spannungsangabe. Gehst du darüber, fällt der Kondensator aus. Ein 6,3-V-Elektrolytkondensator ist an 5 V in Ordnung, aber nicht an 9 V. Ein 63-V-Typ ist an beiden sicher, aber größer. Gepolte Kondensatoren haben außerdem ein +-Bein, das zur höheren Spannung zeigen muss.
