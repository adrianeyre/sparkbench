## title

Menü mit zwei Pads

## summary

Ein 5-Wege-Schalter braucht für jede Richtung einen Pin. Eine AD-Tastatur legt fünf Tasten auf einen einzigen analogen Pin.

## complete

Das Board hat jede Taste benannt, die du gedrückt hast. Der 5-Wege-Schalter brauchte fünf Pins und einen gemeinsamen Draht. Die AD-Tastatur brauchte nur einen Pin: Jede Taste macht ihre eigene Spannung, und das Board unterscheidet sie am Messwert.

## step:add-ad

Ein **Mikrocontroller**-Board mit einer gelben LED ist schon aufgebaut. Füge eine **AD-Tastatur** hinzu. Verbinde ihren OUT-Pin mit dem Pin A0 des Boards, ihren **+**-Pin mit dem 5V-Pin und ihren GND-Pin mit dem schwarzen Draht. Drücke **Start**, wähle die Tastatur aus und drücke **Taste 3**.

## step:add-nav

Füge einen **5-Wege-Navigationsschalter** hinzu. Verbinde seinen COM-Pin mit dem schwarzen Draht. Verbinde seine Pins UP, DWN, LFT, RHT und MID mit den Pins 2, 3, 4, 5 und 6 des Boards. Drücke **Start**, wähle den Schalter aus und wähle **Nach oben schieben**.

## hint:needs-ad

Ziehe eine **AD-Tastatur** aus der Schublade **Bauteile** auf die Werkbank.

## hint:out-not-on-a0

Der OUT-Pin der Tastatur muss mit dem Pin A0 des Boards verbunden sein.

## hint:vcc-not-on-5v

Der +-Pin der Tastatur muss mit dem 5V-Pin des Boards verbunden sein.

## hint:ad-gnd-not-to-minus

Der GND-Pin der Tastatur muss mit dem schwarzen Draht verbunden sein.

## hint:button-not-seen

Das Board hat „Button 3“ nicht gesehen. Drücke **Start**, wähle dann die Tastatur aus und drücke **Taste 3**.

## hint:needs-nav

Ziehe einen **5-Wege-Navigationsschalter** aus der Schublade **Bauteile** auf die Werkbank.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:com-not-to-minus

Der COM-Pin des Schalters muss mit dem schwarzen Draht verbunden sein.

## hint:up-not-on-pin

Der UP-Pin des Schalters muss mit Pin 2 des Boards verbunden sein.

## hint:mid-not-on-pin

Der MID-Pin des Schalters muss mit Pin 6 des Boards verbunden sein.

## hint:up-not-seen

Das Board hat „Up“ nicht gesehen. Drücke **Start**, wähle dann den Schalter aus und wähle **Nach oben schieben**.

## deeper:ladder-of-voltages

In der AD-Tastatur sitzt eine Kette von Widerständen zwischen der Versorgung und dem OUT-Pin. Jede Taste greift die Kette an einer anderen Stelle ab, also macht jede ihre eigene Spannung. Ein analoger Pin kann fünf Tasten unterscheiden. Der Preis: Zwei gleichzeitig gedrückte Tasten ergeben einen verwirrten Messwert.
