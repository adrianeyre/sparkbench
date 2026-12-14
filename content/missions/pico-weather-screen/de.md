<!-- Mission 109. Words only: the circuit and checks are in pico-weather-screen.json. -->

## title

Ein Pico-Wetterdisplay in Python

## summary

Bau ein kleines Wetterdisplay: Ein Python-Programm auf der Platine im Pico-Stil liest einen DHT22 und zeigt die Werte auf einem OLED-Display.

## complete

Dein Wetterdisplay funktioniert. Ein Sensor, ein Display und ein paar Zeilen Python: So zeigt dir ein Thermostat zu Hause, wie es im Raum ist.

## step:add-sensor

Auf der **Platine im Pico-Stil** ist ein **Python**-Programm geladen. Wähle die Platine aus, um es zu lesen. Alle zwei Sekunden fragt es einen **DHT22** nach Temperatur und Luftfeuchte (wie feucht die Luft ist) und zeigt beide dann auf einem Display.

Füge zuerst einen **DHT22** hinzu. Verbinde seinen **VCC** mit **3V3**, seinen **DATA** mit **GP15** und seinen **GND** mit **GND**.

## step:add-screen

Füge jetzt das **OLED-Display** hinzu. Es spricht über **I2C**: zwei Drähte, **SDA** für die Daten und **SCL** für den Takt. Verbinde **GND** mit **GND**, **VCC** mit **3V3**, **SCL** mit **GP5** und **SDA** mit **GP4**.

## step:run-it

Drücke **Start**. Nach einem Moment zeigt das Display Temperatur und Luftfeuchte. Wähle den DHT22 aus und ändere seine **Temperatur**: Das Display folgt zwei Sekunden später.

## tip:run-it

Drücke **Start** und beobachte das OLED-Display.

## hint:sensor-not-wired

Am DHT22 musst du drei Drähte verbinden: **VCC** mit **3V3**, **DATA** mit **GP15** und **GND** mit **GND**. Sein dritter Pin bleibt frei.

## hint:screen-not-wired

Das Display braucht vier Drähte: **GND** an **GND**, **VCC** an **3V3**, **SCL** an **GP5** und **SDA** an **GP4**. Prüfe, ob SDA und SCL vertauscht sind.

## hint:screen-blank

Das Display zeigt noch keinen Wert. Lass es einen Moment laufen. Bleibt es leer, lies den Fehler unter dem Code: Er nennt die Zeile, die nicht geklappt hat.

## deeper:one-wire

Der DHT22 schickt seinen ganzen Messwert über einen einzigen DATA-Draht: 40 Bits aus kurzen und langen Pulsen. `sensor.measure()` fragt einen Messwert an und entschlüsselt die Pulse. Der Sensor braucht etwa zwei Sekunden zwischen zwei Messungen, darum schläft das Programm zwei Sekunden lang.

## deeper:i2c

Mit I2C können sich viele Bauteile dieselben zwei Drähte teilen. Jedes hat eine Adresse, und das Display antwortet auf 0x3C. Das Programm nennt sie nie: `SSD1306_I2C` nimmt 0x3C, wenn du ihm keine andere gibst.
