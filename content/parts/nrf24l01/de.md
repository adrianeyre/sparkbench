<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **nRF24L01** ist ein kleines 2,4-GHz-Funkmodul. Er sendet kurze Nachrichten, jeweils bis zu 32 Bytes, an andere nRF24L01-Module quer durch einen Raum. Eine Platine richtet ihn ein und übergibt ihm Nachrichten über SPI (CE, CSN, SCK, MOSI und MISO). Sein IRQ-Pin geht auf LOW, wenn eine Nachricht ankommt oder ein Senden abgeschlossen ist.

Zwei Funkmodule hören einander nur, wenn sie sich in allem einig sind: derselbe Kanal (0 bis 125), dieselbe Datenrate (250 kbps, 1 Mbps oder 2 Mbps), dieselbe Nutzlastgröße und eine fünf Byte lange Adresse, an die der Sender schreibt und auf der der Empfänger eine Lese-Pipe offen hat. Der Empfänger muss zuhören. Kommt eine Nachricht durch, schickt der Empfänger eine Bestätigung zurück, sodass der Sender weiß, dass sie angekommen ist.

Er läuft nur mit 3,3 V: 5 V beschädigen ihn, obwohl seine Signal-Pins die Pegel einer 5-V-Platine akzeptieren. Beim Senden fließen kurze Stromstöße, setze also einen 10-µF-Kondensator zwischen VCC und GND direkt am Modul. Ohne ihn setzt sich das Funkmodul zurück oder verliert Nachrichten. Seine 2×4-Stiftleiste passt nicht in eine Steckplatine, deshalb liegt er auf der Werkbank, und du verdrahtest seine Pins.
