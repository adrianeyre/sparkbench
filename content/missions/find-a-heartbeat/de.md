## title

Einen Herzschlag finden

## summary

Ein MAX30102 leuchtet in eine Fingerspitze und beobachtet, wie das Licht mit jedem Herzschlag schwächer wird. Ein Board zählt die Schläge.

## complete

Dein Pulsmesser funktioniert. Blut nimmt mehr Licht auf, jedes Mal wenn das Herz es durch deinen Finger drückt. Der MAX30102 sendet die Lichtwerte per I2C an das Board. Das Board findet die Einbrüche, misst die Zeit zwischen ihnen und gibt die Schläge pro Minute aus.

## step:add-sensor

Füge einen **MAX30102 Herzfrequenz-Sensor** hinzu. Sein VIN geht an den **5V**-Pin des Boards und sein GND an den schwarzen Draht. Sein SDA geht an **A4** und sein SCL an **A5**.

## step:put-a-finger-on

Drücke **Start** und öffne den **Seriellen Monitor**. Wähle den Sensor aus und schalte **Finger auf dem Sensor** an. Nach ein paar Schlägen gibt das Board die Schläge pro Minute aus.

## tip:put-a-finger-on

Drücke **Start**, wähle dann den Sensor aus und schalte **Finger auf dem Sensor** an.

## hint:needs-sensor

Ziehe einen **MAX30102 Herzfrequenz-Sensor** aus der Schublade **Bauteile**.

## hint:short-circuit

Plus- und Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:vin-not-to-5v

VIN des Sensors muss mit dem **5V**-Pin des Boards in einer Spalte liegen.

## hint:gnd-not-to-minus

GND des Sensors muss mit dem schwarzen Draht in einer Spalte liegen.

## hint:sda-not-on-a4

SDA des Sensors muss mit dem **A4**-Pin des Boards in einer Spalte liegen.

## hint:scl-not-on-a5

SCL des Sensors muss mit dem **A5**-Pin des Boards in einer Spalte liegen.

## hint:no-beats

Das Board hat noch keinen Schlag gefunden. Drücke **Start**, schalte **Finger auf dem Sensor** an und warte ein paar Sekunden.

## deeper:red-and-infrared

Der MAX30102 hat eine rote und eine infrarote LED. Blut, das Sauerstoff trägt, nimmt sie unterschiedlich auf. Der Vergleich beider Werte kann zeigen, wie viel Sauerstoff das Blut trägt. Diese Mission zählt Schläge nur mit dem Infrarotlicht.
