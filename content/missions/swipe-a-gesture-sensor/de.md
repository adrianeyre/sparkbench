## title

Einen Gestensensor wischen

## summary

Ein APDS-9960 sieht, wie eine Hand vorbeiwischt. Ein Board macht aus jedem Wischen eine leuchtende LED.

## complete

Dein Gestensensor funktioniert. Der APDS-9960 hat vier winzige Lichtsensoren, die eine vorbeiziehende Hand sehen. Das Board fragt ihn über I2C, in welche Richtung die Hand ging, gibt die Antwort aus und lässt diese LED leuchten. Er läuft mit 3,3 V, also wird sein VCC mit dem Pin 3V3 des Boards verbunden.

## step:add-sensor

Füge einen **APDS-9960-Gestensensor** hinzu. Sein VCC kommt an den Pin **3V3** des Boards, **nicht** an den 5V-Pin, der ihn beschädigen könnte. Sein GND kommt neben den schwarzen Draht, sein SDA an **A4** und sein SCL an **A5**.

## step:swipe-left

Drücke **Start**. Wähle den Sensor aus und drücke **Nach links wischen**. Das Board gibt Left aus und die gelbe LED leuchtet.

## tip:swipe-left

Drücke **Start**, wähle dann den Sensor aus und drücke **Nach links wischen**.

## hint:needs-sensor

Ziehe einen **APDS-9960-Gestensensor** aus der Schublade **Bauteile**.

## hint:short-circuit

Die Seiten + und − sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:vcc-not-to-3v3

VCC des Sensors muss sich eine Spalte mit dem Pin **3V3** des Boards teilen.

## hint:gnd-not-to-minus

GND des Sensors muss sich eine Spalte mit dem schwarzen Draht teilen.

## hint:sda-not-on-a4

SDA des Sensors muss sich eine Spalte mit dem Pin **A4** des Boards teilen.

## hint:scl-not-on-a5

SCL des Sensors muss sich eine Spalte mit dem Pin **A5** des Boards teilen.

## hint:no-swipe

Das Board hat kein Wischen gesehen. Drücke **Start** und dann **Nach links wischen**.

## hint:left-lit

Der Strom der gelben LED stimmt noch nicht.

## hint:no-swipe-seen

Die gelbe LED ist dunkel. Drücke **Start**, wähle den Sensor aus und drücke **Nach links wischen**.

## deeper:more-than-gestures

Der APDS-9960 hat vier Aufgaben. Er liest Gesten, wie nah eine Hand ist, die Farbe vor ihm und das Raumlicht. Jede ist ein eigener Stimulus am Bauteil. Diese Mission nutzt nur die Gesten.
