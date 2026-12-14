<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ten wyświetlacz ma cztery znaki, każdy z **14 segmentów**. Dzięki 14 segmentom może pokazywać litery, nie tylko cyfry.

Steruje nim układ HT16K33 przez I2C. Jego adres to od 0x70 do 0x77, ustawiany zworkami lutowniczymi, więc do ośmiu może dzielić te same dwa przewody.

Używa się go do krótkich słów i kodów, jak nazwa menu albo błąd.
