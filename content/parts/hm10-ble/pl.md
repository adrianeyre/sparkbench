<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HM-10** to moduł szeregowy Bluetooth Low Energy (BLE, czyli Bluetooth 4.0). Tak jak HC-05 przekazuje port szeregowy płytki z prędkością 9600 bodów do telefonu albo do innego HM-10, ale używa nowszego, energooszczędnego rodzaju Bluetooth, z którym telefony rozmawiają przez aplikacje i który zużywa o wiele mniej prądu.

Ponieważ BLE to inny rodzaj radia, HM-10 nie połączy się z HC-05 ani z HC-06. Ma sześć pinów: STATE (HIGH, gdy jest połączenie), VCC, GND, TXD, RXD i BRK. Ściągnięcie BRK w stan LOW zrywa połączenie. VCC przyjmuje od 3,6 do 6 V, a RXD i TXD mają 3,3 V, więc TX płytki 5 V potrzebuje dzielnika.

Odpowiada na polecenia AT, gdy nic nie jest połączone: `AT+NAME?` daje OK+NAME: i jego nazwę, a `AT+ROLE1` robi z niego urządzenie centralne (master), które łączy się z innym HM-10 o tej samej nazwie. Nadaje się do aplikacji na telefon i projektów na baterie.
