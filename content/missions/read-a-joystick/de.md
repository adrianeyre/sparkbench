## title

Einen Joystick auslesen

## summary

Ein Daumen-Joystick besteht aus zwei Potentiometern und einem Taster. Eine Platine liest, wo der Stick steht.

## complete

Die Platine hat deinen Stick gelesen. In Ruhe liegt jede Seite nahe der Mitte, bei etwa 512. Ganz an ein Ende gedrückt liest sie etwa 1023. Der Stick besteht aus zwei Potentiometern, eines für links und rechts und eines für oben und unten. Den Stick hineinzudrücken ist ein Taster.

## step:add-stick

Eine **Mikrocontroller**-Platine mit einer roten und einer grünen LED ist auf der Platine. Setze einen **Joystick** ein. Verbinde seine Pins VRx und VRy mit den Pins A0 und A1 der Platine und seinen Pin SW mit Pin 2. Verbinde seinen Pin **+5V** mit dem Pin 5V der Platine und seinen Pin GND mit dem schwarzen Draht.

## step:press-stick

Drücke **Start** und öffne den **Seriellen Monitor**. Die Platine gibt X und Y aus, beide nahe 512. Wähle den Joystick aus und benutze **Gedrückt halten**. Die Platine fügt das Wort „pressed“ hinzu.

## tip:press-stick

Drücke **Start**. Öffne den **Seriellen Monitor**. Drücke den Stick hinein.

## hint:needs-stick

Ziehe einen **Joystick** aus der Schublade **Bauteile** auf die Werkbank.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:vrx-not-on-a0

VRx des Joysticks muss mit dem Pin A0 der Platine verbunden sein.

## hint:vry-not-on-a1

VRy des Joysticks muss mit dem Pin A1 der Platine verbunden sein.

## hint:sw-not-on-pin

SW des Joysticks muss mit Pin 2 der Platine verbunden sein.

## hint:vcc-not-on-5v

Der Pin +5V des Joysticks muss mit dem Pin 5V der Platine verbunden sein.

## hint:gnd-not-to-minus

Der Pin GND des Joysticks muss mit dem schwarzen Draht verbunden sein.

## hint:press-not-seen

Die Platine hat das Drücken nicht bemerkt. Drücke **Start**, wähle dann den Joystick aus und benutze **Gedrückt halten**. Prüfe die fünf Drähte.

## deeper:two-pots

Jede Achse ist ein 10-kΩ-Potentiometer, an dessen Schleifer der Stick sitzt. In der Mitte liegt der Schleifer bei der halben Versorgungsspannung, also liest die Platine etwa 512 von 1023. Drückst du den Stick in eine Richtung, steigt die Spannung. Drückst du ihn in die andere, fällt sie.
