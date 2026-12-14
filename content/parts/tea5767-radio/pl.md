<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł TEA5767** to **radio FM**, które płytka stroi przez **I2C**, pod adresem **0x60**. Żeby je nastroić, Program zapisuje **5 bajtów** z częstotliwością (jako liczbą PLL) i ustawieniami takimi jak wyciszenie i mono; nie ma rejestrów, które trzeba wskazywać. Odczytując z powrotem 5 bajtów, dowiaduje się, czy radio jest nastrojone, jaki jest **poziom sygnału** (0–15) i czy stacja nadaje w **stereo**.

Tutaj słyszy kilka udawanych stacji w paśmie FM, 87,5–108 MHz. Nastrój blisko jednej, a poziom podskoczy; między stacjami jest tylko słaby szum. Wyszukiwanie samo znajduje następną stację.

Działa na **3,3 V lub 5 V**, a wzmacniacz słuchawkowy i gniazdo anteny ma na płytce. Nadaje się do radioodbiorników na biurko i odbiorników z wyświetlaczem i przyciskami do strojenia.
