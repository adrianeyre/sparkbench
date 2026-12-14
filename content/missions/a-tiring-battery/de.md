## title

Eine müde Batterie

## summary

Ein Batteriehalter lässt eine LED leuchten. Sieh, was mit dem Leuchten passiert, wenn die Batterie leer wird.

## complete

Die LED wurde dunkler, als die Spannung fiel. Zellen und Batterien starten mit ihrer vollen Spannung und sacken beim Benutzen langsam ab. Jede Batterie verhält sich so: AA, AAA, 18650, LiPo oder Blei-Säure. Der Halter ist das rote Paar + und −, das das Board speist.

## step:add-lamp

Ein Halter mit vier **AA**-Zellen speist das Board. Füge einen **Widerstand** und eine **rote LED** hintereinander von der +-Schiene zur −-Schiene hinzu. Stelle den Widerstand auf 470 Ω. Setze das lange Bein der LED an den Widerstand. Drücke **Start**.

## step:run-down

Lass die Batterie nun leer werden. Wähle die Batterie aus und stelle ihre **Spannung** auf 4,5 V, als wäre sie fast leer. Drücke **Start**. Die LED ist dunkler. Jede Batterie kann so leer werden, ob **AA**, **LiPo** oder **Blei-Säure**.

## tip:run-down

Wähle die Batterie aus, stelle die **Spannung** auf 4,5 V und drücke **Start**.

## hint:needs-resistor

Ziehe einen **Widerstand** aus der Schublade **Bauteile** auf das Board.

## hint:needs-led

Ziehe eine **LED** aus der Schublade **Bauteile** auf das Board.

## hint:short-circuit

Die Plus- und die Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:battery-voltage

Die Batterie sollte etwa 6 V liefern. Wähle sie aus und prüfe, ob ihre **Spannung** wieder auf dem Startwert steht.

## hint:led-current

Der Strom der LED stimmt nicht. Ist der Widerstand auf 470 Ω eingestellt?

## hint:led-dark

Die LED ist dunkel. Sitzt sie richtig herum, mit dem Widerstand in Reihe?

## hint:led-too-bright

Zu viel Strom fließt durch die LED. Ist der Widerstand auf 470 Ω eingestellt?

## hint:battery-sag

Wähle die Batterie aus und stelle ihre **Spannung** auf 4,5 V.

## hint:battery-full

Die Batterie ist noch voll. Stelle ihre **Spannung** auf 4,5 V herunter.

## hint:led-dimmer

Der Strom der LED stimmt nicht. Ist der Widerstand noch 470 Ω?

## hint:led-still-bright

Die LED ist noch hell. Senke die **Spannung** der Batterie auf 4,5 V.

## deeper:voltage-and-size

Zellen addieren sich, wenn du sie hintereinander schaltest. Jede AA gibt 1,5 V, vier geben also 6 V und acht 12 V. Eine größere Zelle, etwa eine D, hat trotzdem 1,5 V. Sie hält nur länger, weil sie mehr Energie speichert.

## deeper:ohms-law

Der Widerstand bekommt die Batteriespannung minus die 2 V der LED. Bei 6 V sind das 4 V, also ergibt 4 ÷ 470 etwa 8,5 mA. Bei 4,5 V sind es 2,5 ÷ 470, etwa 5 mA.
