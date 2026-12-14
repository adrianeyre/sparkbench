<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Czytnik RFID RC522** czyta karty i breloki trzymane kilka centymetrów od niego, drogą radiową na 13,56 MHz. Miedziana pętla wokół płytki to jego antena. Każda karta ma niepowtarzalny identyfikator, UID, który płytka odczytuje przez SPI, by odróżnić jedną kartę od drugiej.

Karty to MIFARE Classic 1K: oprócz UID każda ma 1 KB pamięci w 64 blokach po 16 bajtów. Program może czytać i zapisywać bloki, gdy poda właściwy klucz, więc karta może nosić imię, saldo albo licznik. Blok 0 zawiera UID i nie można go zmienić.

W symulatorze Bodziec **Tag przy czytniku** przykłada do czytnika kartę, breloka, nieznaną kartę albo nic. Każda ma własny UID, a to, co Program zapisze na karcie, zostaje na niej do końca Uruchomienia.

Działa tylko na 3,3 V: 5 V na jego pinie 3.3V go uszkadza. Jego pin SDA to wybór układu SPI.

Nadaje się do zamków do drzwi, logowania i wszystkiego, co otwiera się dla właściwej karty.
