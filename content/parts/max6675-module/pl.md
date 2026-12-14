<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX6675** odczytuje **termoparę typu K**: dwa różne metale zgrzane na końcu, które dają maleńkie napięcie, około 41 µV na stopień. Układ wzmacnia je, koryguje według temperatury własnych zacisków i zamienia na liczbę od **0 do 1023,75 °C** z krokiem ćwierć stopnia.

Tylko nadaje, przez SPI: płytka ściąga **CS** do stanu niskiego i taktuje 16 bitów z **SO** za pomocą **SCK**. Bit 2 jest ustawiony, gdy termopara jest otwarta, odłączona lub uszkodzona, a biblioteka odczytuje wtedy NaN. Nowy odczyt jest gotowy co 0,22 s.

Termopary mierzą tam, gdzie inne czujniki się topią: w piekarnikach, piecach, wędzarniach, lutownicach i dyszach drukarek 3D.
