<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł MCP2515** podłącza płytkę do **magistrali CAN**, sieci, której używają samochody i maszyny. Kontroler MCP2515 rozmawia z płytką przez **SPI** (SCK, SI, SO, CS i INT), a nadajnik-odbiornik TJA1050 steruje parą przewodów magistrali, **CANH** i **CANL**, na złączu śrubowym.

Każda wiadomość ma identyfikator, a gdy dwa węzły mówią naraz, wygrywa niższy identyfikator i żadna z wiadomości się nie psuje. Wszystkie pozostałe węzły potwierdzają dobrą wiadomość, więc węzeł sam na magistrali nie dostaje odpowiedzi.

Moduł ma **kwarc 8 MHz** (niektóre mają 16 MHz). Program musi podać ten sam kwarc (`MCP_8MHZ`), bo inaczej prędkość transmisji wyjdzie zła i żaden inny węzeł go nie zrozumie. Każdy węzeł na magistrali potrzebuje tej samej prędkości transmisji. Załóż **terminator 120 Ω** między CANH i CANL na każdym końcu magistrali: zakłada go **zworka J1**, a tutaj Ustawienie **Terminator 120 Ω założony**. Połącz CANH z CANH i CANL z CANL.

Do nadajnika-odbiornika potrzebuje **5 V**. Nadaje się do diagnostyki samochodów, robotów i maszyn, których sterowniki dzielą jedną parę przewodów.
