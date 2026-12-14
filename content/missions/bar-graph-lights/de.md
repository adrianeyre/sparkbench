## title

Einen Leuchtbalken zum Leuchten bringen

## summary

Eine LED-Balkenanzeige besteht aus zehn LEDs in einem Gehäuse. Lass einige leuchten und bau so eine Pegelanzeige.

## complete

Vier der zehn Segmente leuchten wie eine Anzeige bei 40 %. Jedes Segment ist eine eigene LED mit einem eigenen Widerstand. Ein Mikrocontroller oder eine Kette aus Komparatoren kann mehr oder weniger Segmente leuchten lassen, wenn ein Signal steigt.

## step:add-bar

Setze die **LED-Balkenanzeige** quer über die Mitte des Boards. Verbinde alle zehn Anschlüsse auf der **−**-Seite (Pins 11 bis 20) mit dem schwarzen Draht. Das sind die Kathoden. Noch leuchtet nichts.

## step:light-two

Füge zwei **Widerstände** vom roten Draht zu den Anschlüssen für die Segmente **1** und **2** hinzu (Pins 1 und 2). Drücke **Start**. Zwei Segmente leuchten.

## step:light-four

Füge zwei weitere **Widerstände** für die Segmente **3** und **4** hinzu. Drücke **Start**. Vier Segmente leuchten, wie eine Anzeige bei 40 %.

## hint:needs-bar

Ziehe die LED-Balkenanzeige aus der Schublade **Bauteile** auf das Board.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:cathode-not-to-minus

Verbinde die Kathodenanschlüsse auf der −-Seite (Pins 11 bis 20) mit dem schwarzen Draht.

## hint:needs-resistors

Du brauchst zwei Widerstände. Ziehe sie aus der Schublade **Bauteile**.

## hint:one-not-joined

Ein Widerstand muss mit dem Anschluss für Segment 1 in einer Spalte liegen.

## hint:two-not-joined

Ein Widerstand muss mit dem Anschluss für Segment 2 in einer Spalte liegen.

## hint:segment-current

Die Segmente bekommen noch keinen sicheren Strom.

## hint:dark

Es fließt kein Strom. Verbindet jeder Widerstand + mit einem Segmentanschluss?

## hint:needs-four

Du brauchst insgesamt vier Widerstände.

## hint:three-not-joined

Ein Widerstand muss mit dem Anschluss für Segment 3 in einer Spalte liegen.

## hint:four-not-joined

Ein Widerstand muss mit dem Anschluss für Segment 4 in einer Spalte liegen.

## hint:more-current

Die neuen Segmente bekommen keinen sicheren Strom.

## hint:more-dark

Ein neues Segment ist dunkel. Verbindet jeder Widerstand + mit seinem Anschluss?

## deeper:ten-leds

Segment n hat seine Anode an Pin n und seine Kathode an Pin 21 − n, also laufen die Pins im Kreis. Jedes Segment ist eine eigene LED, deshalb braucht jedes seinen eigenen Widerstand. 5 V minus etwa 2 V ergibt 3 V, und 3 V ÷ 220 Ω sind etwa 14 mA pro Segment.
