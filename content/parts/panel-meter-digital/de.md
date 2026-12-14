<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **digitales Einbaumessgerät** zeigt Volt und Ampere gleichzeitig an: Volt in der oberen Zeile in Rot, Ampere in der unteren Zeile in Blau. Es misst bis 100 V und 10 A.

Es braucht eine eigene Versorgung: 4,5 bis 30 V an VCC, mit GND am Minuspol der Versorgung. V+ kommt an die Spannung, die du messen willst. Für den Strom kommt der Minuspol des Verbrauchers an LOAD: Der Strom fließt durch einen winzigen Shunt im Inneren nach GND, und das Messgerät liest die kleine Spannung daran.

Es macht etwa dreimal pro Sekunde eine neue Messung.

Es wird verwendet, um Spannung und Strom eines Netzteils zusammen anzuzeigen.
