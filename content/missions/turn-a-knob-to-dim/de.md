## title

Einen Knopf zum Dimmen drehen

## summary

Ein Drehgeber dreht sich immer weiter und rastet bei jedem Schritt ein. Eine Platine zählt die Rasten und dimmt eine LED.

## complete

Du hast den Knopf drei Rasten gedreht und die Platine hat 3 gezählt. Ein Drehgeber sendet zwei Impulssignale, CLK und DT. Die Reihenfolge, in der sie wechseln, sagt der Platine, in welche Richtung du gedreht hast, und jede Raste ist eine Zählung.

## step:add-encoder

Eine **Mikrocontroller**-Platine mit einer gelben LED ist auf der Platine. Setze einen **Drehgeber** ein. Verbinde seine Pins CLK, DT und SW mit den Pins 2, 3 und 4 der Platine. Verbinde seinen **+**-Pin mit dem 5V-Pin der Platine und seinen GND-Pin mit dem schwarzen Draht.

## step:turn-knob

Drücke **Start** und öffne den **Seriellen Monitor**. Drehe den Knopf drei Rasten. Die Platine gibt „Brightness: 3“ aus und die LED leuchtet heller.

## tip:turn-knob

Drücke **Start**. Öffne den **Seriellen Monitor**. Drehe den Knopf drei Rasten.

## hint:needs-encoder

Ziehe einen **Drehgeber** aus der Schublade **Bauteile** auf die **Werkbank**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:clk-not-on-pin

CLK des Drehgebers muss mit Pin 2 der Platine verbunden sein.

## hint:dt-not-on-pin

DT des Drehgebers muss mit Pin 3 der Platine verbunden sein.

## hint:sw-not-on-pin

SW des Drehgebers muss mit Pin 4 der Platine verbunden sein.

## hint:vcc-not-on-5v

Der +-Pin des Drehgebers muss mit dem 5V-Pin der Platine verbunden sein.

## hint:gnd-not-to-minus

Der GND-Pin des Drehgebers muss mit dem schwarzen Draht verbunden sein.

## hint:turn-not-seen

Die Platine hat keine drei Rasten gezählt. Drücke **Start**, wähle dann den Drehgeber aus und drehe den Knopf. Prüfe die fünf Drähte.

## deeper:quadrature

Der Drehgeber hat innen zwei Schalter, die eine Vierteldrehung versetzt öffnen und schließen. Drehst du in die eine Richtung, wechselt CLK vor DT. Drehst du in die andere, wechselt DT zuerst. Die Platine muss nur sehen, was zuerst kam. Das nennt man **Quadratur**. Anders als ein Potentiometer hat ein Drehgeber keinen Endanschlag und keine feste Position: Er meldet nur, wie weit er sich bewegt hat.
