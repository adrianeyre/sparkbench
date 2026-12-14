<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**23LC1024** to układ pamięci: 1 Mbit statycznego RAM, czyli 131072 bajty. Płytka zapisuje w nim bajty i odczytuje je z powrotem przez SPI. Jak każdy RAM zapomina wszystko po wyłączeniu zasilania.

To układ z 8 pinami, który pracuje na 2,5 V do 5,5 V. CS, SCK, SI i SO to jego piny SPI. **HOLD** musi być podłączony do stanu HIGH, bo inaczej układ wstrzymuje się i nie reaguje na zegar. Żeby zapisać, ściągnij CS w stan LOW i wyślij 0x02, trzybajtowy adres, a potem dane. Żeby odczytać, wyślij 0x03 i adres, a potem dalej taktuj zegar, żeby dostać bajty z powrotem. W zwykłym trybie sekwencyjnym adres sam rośnie, więc długi blok bajtów idzie w jednej wiadomości.

Daje małej płytce o wiele więcej pamięci, niż ma w środku, na próbki dźwięku, bufory ekranu albo dziennik odczytów.
