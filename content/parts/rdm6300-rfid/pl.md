<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**RDM6300** odczytuje znaczniki EM4100 **125 kHz**, starszy rodzaj kart i breloków używanych do drzwi i rejestratorów czasu pracy. Nie potrzebuje biblioteki, żeby zacząć: gdy znacznik zbliży się do jego płaskiej cewki antenowej, wysyła ID znacznika przez **TX** z prędkością **9600 bodów**, raz za razem, dopóki znacznik tam jest.

Każda wiadomość ma 14 bajtów: **0x02** na początek, **10 znaków szesnastkowych** (bajt wersji i 4-bajtowe ID), **2 znaki szesnastkowe** sumy kontrolnej (wszystkie pięć bajtów połączonych przez XOR) i **0x03** na koniec. Połącz jego TX z RX płytki; jego RX nie jest używany.

Działa tylko na **5 V**. Jego znaczniki to nie to samo co karty MIFARE 13,56 MHz: RC522 ani PN532 nie potrafi ich odczytać, a on nie potrafi odczytać ich znaczników. Wybierz znacznik bodźcem **Znacznik przy czytniku**. Nadaje się do wejść przez drzwi, rejestratorów czasu pracy i karmników dla zwierząt, które rozpoznają każdy znacznik.
