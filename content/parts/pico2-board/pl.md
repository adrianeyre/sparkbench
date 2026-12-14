<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Płytka typu Pico 2** to szybszy następca płytki typu Pico. Ma układ RP2350, te same 40 pinów w tej samej kolejności i tę samą logikę 3,3 V, więc obwód zbudowany dla Pico działa też tutaj. Jej własna dioda LED jest na GP25.

Wielka różnica polega na tym, że większość pinów GPIO wytrzymuje 5 V: sygnał 5 V z czujnika może trafić prosto do pinu i go nie uszkodzi. Piny analogowe GP26, GP27 i GP28 tego nie wytrzymują, więc trzymaj 5 V z dala od nich. Wyjścia nadal dają 3,3 V.

Używaj jej do projektów w MicroPythonie albo C, które potrzebują większej szybkości albo odczytują czujniki 5 V, takie jak echo ultradźwiękowego czujnika odległości.
