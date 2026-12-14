## title

Farben zählen mit einem TCS3200

## summary

Ein TCS3200 macht aus jeder Lichtfarbe einen Strom von Pulsen. Ein Board misst ihre Dauer und lässt die LED der stärksten Farbe leuchten.

## complete

Dein Farbsensor funktioniert. Der TCS3200 hat vier Farbfilter. Das Board wählt mit den Pins S2 und S3 einen aus und misst, wie lange OUT auf low bleibt. Ein kürzerer Puls bedeutet mehr von dieser Farbe. Das Board lässt die rote, grüne oder blaue LED für die stärkste leuchten.

## step:add-sensor

Füge einen **TCS3200-Farbsensor** hinzu. Seine Pins S0, S1, S2 und S3 gehen an die Pins **D4**, **D5**, **D6** und **D7** des Boards. Sein OUT geht an **D8**. Sein VCC geht an den **5V**-Pin des Boards und sein GND an den schwarzen Draht.

## step:show-red

Drücke **Start**. Das Board gibt für jede Farbe eine Pulslänge aus. Wähle dann den Sensor aus und nimm für seine **Farbe** die Voreinstellung **Reife Tomate**. Die rote LED leuchtet.

## tip:show-red

Drücke **Start**, wähle dann den Sensor aus und nimm für **Farbe** die Voreinstellung **Reife Tomate**.

## hint:needs-sensor

Ziehe einen **TCS3200-Farbsensor** aus der Schublade **Bauteile**.

## hint:short-circuit

Die Plus- und die Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:vcc-not-to-5v

VCC des Sensors muss mit dem **5V**-Pin des Boards in einer Spalte liegen.

## hint:gnd-not-to-minus

GND des Sensors muss mit dem schwarzen Draht in einer Spalte liegen.

## hint:s0-not-on-d4

S0 des Sensors muss mit dem Pin **D4** des Boards in einer Spalte liegen.

## hint:s3-not-on-d7

S3 des Sensors muss mit dem Pin **D7** des Boards in einer Spalte liegen.

## hint:out-not-on-d8

OUT des Sensors muss mit dem Pin **D8** des Boards in einer Spalte liegen.

## hint:no-reading

Das Board hat keinen Farbwert ausgegeben. Drücke **Start** und prüfe die Drähte vom Sensor.

## hint:red-lit

Der Strom der roten LED stimmt noch nicht.

## hint:colour-not-red

Die rote LED ist dunkel. Wähle den Sensor aus und nimm für **Farbe** die Voreinstellung **Reife Tomate**, während die Schaltung läuft.

## deeper:pulse-timing

Der TCS3200 macht aus Licht eine Rechteckwelle. Je mehr Licht der gewählten Farbe, desto schneller die Welle. Die Pins S0 und S1 skalieren die Welle herunter, damit ein Board ihr folgen kann. Das Board misst, wie lange OUT auf low bleibt: Ein kurzer Puls ist eine schnelle Welle, und eine schnelle Welle ist eine starke Farbe.
