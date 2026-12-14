## title

Einen Knopfwert von einem ESP32-S3 senden

## summary

Eine Platine im ESP32-S3-Stil kann sich mit WLAN verbinden. Verbinde einen Drehknopf mit Pin IO4, und die Platine sendet seinen Wert an einen Schein-Server.

## complete

Deine Platine hat sich mit dem Schein-WLAN verbunden und den Wert des Knopfs gesendet. Der Knopf ist ein Spannungsteiler: Sein mittleres Beinchen liefert eine Spannung zwischen 0 V und 3,3 V, und der ADC der Platine macht daraus eine Zahl. Die RGB-LED auf der Platine leuchtet grün, wenn ein POST klappt. Nichts verlässt deinen Browser.

## step:add-knob

Die **Platine im ESP32-S3-Stil** ist auf der Werkbank, ihr Programm ist geladen. Setze ein **Potentiometer** (einen Drehknopf) ein. Ein äußeres Beinchen geht an den Pin **3V3** der Platine und das andere an ihren Pin **GND**. Sein mittleres Beinchen geht an Pin **IO4**. Drücke **Hinweis**, um zu sehen, wo.

## step:run

Drücke **Start** und öffne den **Netzwerkmonitor**. Warte ein paar Sekunden. Jeder POST trägt den Wert des Knopfs.

## tip:run

Drücke **Start**, öffne dann den **Netzwerkmonitor** und warte ein paar Sekunden.

## hint:needs-knob

Ziehe ein **Potentiometer** aus der Schublade **Bauteile**.

## hint:knob-not-on-io4

Das mittlere Beinchen des Knopfs muss mit dem Pin **IO4** der Platine eine Spalte teilen.

## hint:knob-not-on-3v3

Ein äußeres Beinchen des Knopfs muss mit dem Pin **3V3** der Platine eine Spalte teilen.

## hint:knob-not-on-gnd

Das andere äußere Beinchen muss mit dem Pin **GND** der Platine eine Spalte teilen.

## hint:no-post

Drücke **Start** und warte ein paar Sekunden. Die Platine muss sich zuerst mit dem WLAN verbinden.

## deeper:adc-reading

Der ESP32-S3 hat einen 12-Bit-ADC, er liest also 0 bis 4095. Steht der Knopf in der Mitte, liegt IO4 bei etwa 1,65 V, also ist der Wert etwa die Hälfte von 4095. Drehe den Knopf, und der nächste POST zeigt eine neue Zahl.
