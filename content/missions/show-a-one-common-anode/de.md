## title

Anzeige mit gemeinsamer Anode

## summary

Eine Anzeige mit gemeinsamer Anode teilt sich ihr +-Beinchen. Verbinde ein Segment über einen Widerstand mit −, und es leuchtet.

## complete

Die Anzeige zeigt eine 7. Bei einer Anzeige mit gemeinsamer Anode geht das gemeinsame Beinchen an +, und ein Segment leuchtet, wenn Strom es in Richtung − verlässt. Die grüne Anzeige funktioniert genauso, leuchtet aber grün.

## step:add-display

Füge eine **Siebensegmentanzeige** über die Mitte des Boards hinzu. Ihr gemeinsames Beinchen (**com**) geht an den roten Draht, **+**. Eine **grüne** Anzeige mit gemeinsamer Anode geht auch. Noch leuchtet nichts.

## step:draw-a-one

Füge zwei **Widerstände** von Segment **b** und Segment **c** zu −, dem schwarzen Draht, hinzu. Drücke **Start**. Die beiden rechten Segmente leuchten und zeigen eine 1.

## step:draw-a-seven

Füge einen weiteren **Widerstand** von Segment **a**, oben, zu − hinzu. Drücke **Start**. Jetzt steht dort eine 7.

## hint:needs-display

Ziehe eine Siebensegmentanzeige aus der Schublade **Bauteile** auf das Board.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:common-not-to-plus

Bei einer Anzeige mit gemeinsamer Anode muss das gemeinsame Beinchen an den roten Draht, +. Fahre mit der Maus über die Beinchen, um ihre Namen zu sehen.

## hint:needs-resistors

Du brauchst zwei Widerstände. Ziehe sie aus der Schublade **Bauteile**.

## hint:b-not-to-minus

Jeder Widerstand muss ein Segmentbeinchen mit dem schwarzen Draht, −, verbinden.

## hint:b-not-joined

Ein Widerstand muss mit dem Beinchen für Segment b in einer Spalte liegen.

## hint:c-not-joined

Ein Widerstand muss mit dem Beinchen für Segment c in einer Spalte liegen.

## hint:segment-current

Die Segmente bekommen noch keinen sicheren Strom.

## hint:dark

Es fließt kein Strom. Liegt das gemeinsame Beinchen an +, und erreicht jeder Widerstand −?

## hint:needs-third

Du brauchst insgesamt drei Widerstände. Füge einen für Segment a hinzu.

## hint:a-not-joined

Ein Widerstand muss mit dem Beinchen für Segment a in einer Spalte liegen.

## hint:a-current

Das obere Segment bekommt keinen sicheren Strom.

## hint:a-dark

Segment a ist dunkel. Prüfe, dass sein Widerstand − erreicht.

## deeper:common-anode

Bei einer Anzeige mit gemeinsamer Anode sind die sieben LED-Anoden an einem Beinchen verbunden. Verbinde dieses Beinchen mit + und ziehe das eigene Beinchen eines Segments über einen Widerstand nach − herunter, damit es leuchtet. Das ist das Gegenteil einer Anzeige mit gemeinsamer Kathode, bei der das gemeinsame Beinchen an − geht und jedes Segment von + gespeist wird. Mikrocontroller steuern Anzeigen mit gemeinsamer Anode oft, indem sie einen Pin auf Low ziehen.
