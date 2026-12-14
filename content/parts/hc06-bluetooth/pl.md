<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HC-06** to moduł Bluetooth do łącza szeregowego, prostszy kuzyn HC-05. Podłącz go do portu szeregowego płytki, a to, co płytka wyśle na TX, poleci przez Bluetooth do telefonu, a to, co wyśle telefon, dotrze na RX płytki, z prędkością 9600 bodów.

Ma cztery piny (VCC, GND, TXD i RXD) tam, gdzie HC-05 ma sześć: nie ma EN ani STATE. Może być tylko slave'em, więc czeka, aż połączy się z nim telefon albo HC-05 jako master; sam nigdy nie rozpocznie połączenia. VCC przyjmuje od 3,6 do 6 V, a RXD i TXD pracują na 3,3 V, więc TX płytki 5 V idzie do RXD przez dzielnik (1 kΩ i 2 kΩ).

Odpowiada na polecenia AT, gdy nic nie jest połączone, bez naciskania przycisku. Jego odpowiedzi nie mają końców linii: `AT` daje OK, a `AT+NAMEROBOT` zmienia mu nazwę i daje OKsetname. Nadaje się do projektów sterowanych telefonem, w których płytka tylko czeka na połączenie.
