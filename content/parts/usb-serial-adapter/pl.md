<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Przejściówka USB–UART** (często nazywana przejściówką FTDI, od układu jednego producenta) zamienia USB komputera w port szeregowy. Pozwala wgrywać Programy i używać monitora portu szeregowego z płytką, która nie ma własnego USB, taką jak płytka typu Pro Mini.

Podłącz ją na krzyż: **TXD** przejściówki (to, co wysyła) do RX płytki, jej **RXD** (to, co odbiera) do TX płytki, a **GND** do GND. Jej VCC może zasilać płytkę. Ustawienie zworki wybiera 5 V albo 3,3 V dla VCC i poziomów sygnałów: dopasuj je do płytki, bo 5 V w płytce 3,3 V ją uszkadza.

Jej pin DTR przechodzi w stan LOW, gdy komputer otwiera port, co resetuje płytkę, gotową na nowy Program.
