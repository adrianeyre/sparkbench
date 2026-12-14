## title

Einen Wettersensor auslesen

## summary

Ein DHT11 oder DHT22 misst Temperatur und Luftfeuchtigkeit und sendet sie über einen einzigen Draht an ein Board.

## complete

Dein Wettersensor funktioniert. Der DHT schickt dem Board auf seinem DATA-Draht einen kurzen Puls-Schwall, der Temperatur und Luftfeuchtigkeit enthält. Das Board gibt sie alle zwei Sekunden aus. Wenn die Temperatur 28 °C überschreitet, lässt das Programm die LED leuchten. Ein DHT22 ist genauer als ein DHT11.

## step:add-sensor

Füge einen **DHT22**-Sensor hinzu. Ein **DHT11** erledigt dieselbe Aufgabe. Sein VCC geht an den **5V**-Pin des Boards und sein GND an den schwarzen Draht. Sein DATA geht an den **D2**-Pin des Boards.

## step:warm-the-air

Drücke **Start** und öffne den **Serieller Monitor**. Das Board gibt Temperatur und Luftfeuchtigkeit aus. Wähle den Sensor aus und erhöhe die **Temperatur** auf 30 °C. Die LED leuchtet.

## tip:warm-the-air

Drücke **Start**, wähle dann den Sensor aus und erhöhe die **Temperatur**.

## hint:needs-sensor

Ziehe einen **DHT22** oder **DHT11** aus der Schublade **Bauteile**.

## hint:short-circuit

Die Plus- und die Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:vcc-not-to-5v

VCC des Sensors muss mit dem **5V**-Pin des Boards in einer Spalte liegen.

## hint:gnd-not-to-minus

GND des Sensors muss mit dem schwarzen Draht in einer Spalte liegen.

## hint:data-not-on-d2

DATA des Sensors muss mit dem Pin **D2** des Boards in einer Spalte liegen.

## hint:no-reading

Das Board hat keinen Messwert ausgegeben. Drücke **Start**, warte ein paar Sekunden und prüfe die drei Drähte.

## hint:led-lit

Der Strom der LED stimmt noch nicht.

## hint:air-still-cool

Die LED ist dunkel. Wähle den Sensor aus und erhöhe die **Temperatur** über 28 °C, während die Schaltung läuft.

## deeper:dht11-or-dht22

Der DHT11 liefert ganze Grad von 0 bis 50 °C und Luftfeuchtigkeit von 20 bis 90 %. Der DHT22 liefert Zehntelgrad von −40 bis 80 °C und Luftfeuchtigkeit von 0 bis 100 %. Beide brauchen zwei Sekunden zwischen den Messungen. Ihre Programme nutzen dieselbe Bibliothek, aber du sagst ihr, welchen du hast.
