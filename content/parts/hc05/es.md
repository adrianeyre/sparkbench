<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

El **HC-05** es un módulo serie Bluetooth. El texto que una placa envía a su pin RXD sale por el pin TXD del módulo con el que está emparejado, y al revés, a 9600 baudios. Para la placa es simplemente un puerto serie.

Dos HC-05 se emparejan cuando tienen el mismo nombre de emparejamiento y uno es maestro y el otro esclavo. Activa **Teléfono simulado** en los Ajustes de un esclavo y se empareja con un teléfono de mentira. Puedes leer y escribir el texto de ese teléfono en el Monitor de red. El pin STATE está en HIGH mientras está emparejado.

Mantén EN en HIGH al alimentarlo y arranca en modo de comandos AT a 38400 baudios. Entonces responde a comandos como `AT`, `AT+NAME?` y `AT+ROLE=1`, que cambian su nombre y su papel. El módulo admite de 3,6 V a 6 V en VCC, pero RXD es una entrada de 3,3 V. Desde una placa de 5 V, alimenta RXD con un divisor (1 kΩ y 2 kΩ).
