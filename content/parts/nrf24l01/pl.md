<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**nRF24L01** to małe radio 2,4 GHz. Wysyła krótkie wiadomości, do 32 bajtów każda, do innych modułów nRF24L01 w obrębie pokoju. Płytka ustawia je i przekazuje mu wiadomości przez SPI (CE, CSN, SCK, MOSI i MISO). Jego pin IRQ przechodzi w stan LOW, gdy nadejdzie wiadomość albo skończy się wysyłanie.

Dwa radia słyszą się tylko wtedy, gdy zgadzają się we wszystkim: ten sam kanał (0 do 125), ta sama prędkość danych (250 kbps, 1 Mbps lub 2 Mbps), ten sam rozmiar danych i pięciobajtowy adres, na który pisze nadawca, a odbiorca ma otwarty kanał odczytu (reading pipe). Odbiornik musi nasłuchiwać. Gdy wiadomość dotrze, odbiornik odsyła potwierdzenie, więc nadawca wie, że doszła.

Działa tylko na 3,3 V: 5 V go uszkadza, choć jego piny sygnałowe przyjmują poziomy płytki 5 V. Nadawanie pobiera krótkie impulsy prądu, więc wstaw kondensator 10 µF między VCC i GND tuż przy module. Bez niego radio się resetuje albo gubi wiadomości. Jego złącze 2×4 nie pasuje do płytki stykowej, więc leży na Stanowisku, a ty łączysz się z jego pinami.
