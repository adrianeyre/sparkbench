<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Ekran TFT** pokazuje pełne kolory. Ten ma 1,3 cala, jest kwadratowy, ma 240 na 240 pikseli na panelu IPS, więc wygląda ostro pod każdym kątem.

Rozmawia przez SPI na SCL (zegar) i SDA (dane). DC mówi, czy to polecenie, czy dane, a RES uruchamia go od nowa. Ten moduł **nie ma pinu CS**, więc zawsze słucha: nie może dzielić przewodów SPI z innym urządzeniem. BLK wyłącza podświetlenie, gdy jest ściągnięty w stan niski; niepodłączony zostawia je włączone.

Każdy piksel to 16-bitowy kolor RGB565. Panele IPS potrzebują polecenia „invert” (odwróć), żeby pokazać prawdziwe kolory, a biblioteka wysyła je za Ciebie.

Używa się go do jasnych wskaźników, tarcz zegarków i obrazków.
