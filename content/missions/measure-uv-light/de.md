## title

UV-Licht messen

## summary

Ein VEML6070 misst ultraviolettes Licht, die Sorte, die die Haut verbrennt. Ein Board liest ihn über I2C aus.

## complete

Dein UV-Messgerät funktioniert. Der VEML6070 schickt dem Board über I2C eine Zahl. Je größer der UV-Index, desto größer die Zahl. Das Modul hat keine eigenen Pull-up-Widerstände, also halten zwei 4,7-kΩ-Widerstände SDA und SCL auf high.

## step:add-uv

Füge einen **UV-Sensor (VEML6070)** hinzu. Sein VIN geht an den **5V**-Pin des Boards und sein GND an den schwarzen Draht. Sein SDA geht an **A4** und sein SCL an **A5**, neben die zwei 4,7-kΩ-Widerstände.

## step:read-uv

Drücke **Start** und öffne den **Serieller Monitor**. Das Board gibt den UV-Lichtpegel aus. Wähle dann den Sensor aus und erhöhe den **UV-Index** auf 11. Der Pegel steigt.

## tip:read-uv

Drücke **Start**, wähle dann den Sensor aus und erhöhe den **UV-Index**.

## hint:needs-uv

Ziehe einen **UV-Sensor (VEML6070)** aus der Schublade **Bauteile**.

## hint:short-circuit

Die Plus- und die Minusseite sind direkt verbunden. Entferne den Draht, der sie verbindet.

## hint:vin-not-to-5v

VIN des Sensors muss mit dem **5V**-Pin des Boards in einer Spalte liegen.

## hint:gnd-not-to-minus

GND des Sensors muss mit dem schwarzen Draht in einer Spalte liegen.

## hint:sda-not-on-a4

SDA des Sensors muss mit dem Pin **A4** des Boards in einer Spalte liegen.

## hint:scl-not-on-a5

SCL des Sensors muss mit dem Pin **A5** des Boards in einer Spalte liegen.

## hint:no-reading

Das Board hat keinen UV-Wert ausgegeben. Drücke **Start** und prüfe die Drähte vom Sensor.

## hint:uv-not-raised

Der Pegel ist nicht gestiegen. Wähle den Sensor aus und erhöhe den **UV-Index** auf 11, während die Schaltung läuft.

## deeper:uv-index

Der UV-Index reicht von 0 bis 11 oder mehr. Bis 2 ist niedrig. Von 3 bis 5 ist mäßig: Trage Sonnencreme. Von 8 bis 10 ist sehr hoch. Der Sensor sieht nur UV-Licht, also verbirgt ein Fenster, das UV blockiert, ihm die Sonne.
