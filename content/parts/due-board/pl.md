<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Płytka typu Due** to duża, szybka płytka zbudowana wokół SAM3X8E, 32-bitowego układu ARM pracującego z częstotliwością 84 MHz. Ma taki sam układ pinów jak płytka typu Mega, ale pracuje na **3,3 V**: sygnał 5 V na pinie ją uszkadza.

Ma 12 wejść analogowych, od A0 do A11, i dwa piny **DAC**, DAC0 i DAC1. DAC (przetwornik cyfrowo-analogowy) daje prawdziwe, stałe napięcie, a nie impulsy PWM: analogWrite na pinie DAC ustawia poziom między około 0,55 V a 2,75 V.

Dzięki natywnemu portowi USB może udawać klawiaturę albo mysz. Zasilaj ją z USB albo napięciem 7–12 V na VIN.
