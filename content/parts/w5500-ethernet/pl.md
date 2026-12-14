<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł W5500** daje płytce przewodowy **Ethernet**. Układ W5500 sam wykonuje trudną pracę sieciową; płytka rozmawia z nim przez **SPI** (SCK, MOSI, MISO i wybór układu **SCS**), więc każdy moduł na magistrali potrzebuje własnego pinu CS. Tutaj jego kabel łączy go z **udawaną siecią**, w której Program może poprosić o adres i wysyłać zapytania internetowe, które nigdy nie opuszczają twojej przeglądarki.

Układ działa na **3,3 V**: zasilaj go z pinu **3.3V** albo z **5V**, które obniża jego własny stabilizator. Nigdy nie podawaj 5 V na pin 3.3V. Jego piny sygnałowe dobrze znoszą płytkę 5 V. Pobiera około 100 mA, więcej niż wiele części.

Wyciągnij kabel bodźcem **Kabel Ethernet podłączony**: połączenie pada, a zapytania się nie udają. Nadaje się do stacji pogodowych, rejestratorów danych i domowych sterowników podłączonych do routera.
