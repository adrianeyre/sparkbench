<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł mikrofonu MAX9814** to mikrofon z automatyczną regulacją wzmocnienia (AGC): sam zmniejsza wzmocnienie przy głośnych dźwiękach i zwiększa przy cichych, więc wyjście ma mniej więcej tę samą wielkość. To dobre do nagrywania głosów, ale przez to słabo odróżnia głośno od cicho.

Jego piny to AR, OUT, GAIN, VDD (2,7–5,5 V) i GND. OUT spoczywa na 1,25 V i waha się najwyżej o około 1 V w każdą stronę. GAIN ustawia największe wzmocnienie: niepodłączony 60 dB, do GND 50 dB, do VDD 40 dB. AR ustawia, jak szybko zmienia się wzmocnienie; zostaw go niepodłączony.

Ustaw **Poziom dźwięku** (dB) i **Wysokość dźwięku** podczas Uruchomienia; odczytuj OUT na pinie analogowym tak jak w MAX4466.
