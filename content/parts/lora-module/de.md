<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Das **LoRa-Modul** ist ein Funkgerät mit großer Reichweite. Es nutzt einen Chip wie den SX1278 oder den RFM95 und verteilt jedes Paket in steigenden „Chirps“ über ein breites Band, sodass auch ein winziges Signal noch gehört wird: ein paar Kilometer im offenen Gelände, mit einer Batterie, die monatelang hält. Dafür ist es langsam und sendet nur ein paar hundert Bytes pro Sekunde.

Die Platine hat acht Pins: GND, 3.3V, MISO, MOSI, SCK und NSS für SPI, RST zum Zurücksetzen und DIO0, der auf HIGH geht, wenn ein Paket gesendet wurde oder angekommen ist. Sie läuft nur mit 3,3 V. Das Funkteil sitzt unter der Abschirmkappe aus Metall, und die gewickelte Feder ist seine Antenne.

Zwei LoRa-Module hören sich nur, wenn sie vier Dinge gemeinsam haben: die Frequenz (zum Beispiel 433 MHz), den Spreizfaktor (7 bis 12: höher ist langsamer, reicht aber weiter), die Bandbreite (zum Beispiel 125 kHz) und das Sync-Wort (0x12, außer beide Programme ändern es). Die Bibliothek `LoRa` in C und das Modul `lora` in Python stellen sie ein. Es passt zu Wetterstationen, Sensoren auf dem Feld und Funkbaken.
