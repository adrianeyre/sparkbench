<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Nadajnik 433 MHz** to nadająca połowa najtańszego łącza radiowego, jakie istnieje. Gdy jego pin DATA jest w stanie HIGH, nadaje falę nośną na 433 MHz; gdy DATA jest w stanie LOW, milczy. Takie włączanie i wyłączanie fali nośnej nazywa się kluczowaniem amplitudy (ASK) albo kluczowaniem włącz-wyłącz.

To mała kwadratowa zielona płytka z trzema pinami: DATA, VCC i GND. VCC przyjmuje od 3 do 12 V, a więcej woltów nadaje dalej. Okrągła metalowa puszka to rezonator SAW, który ustala częstotliwość. Przewód o długości 17 cm przylutowany do pola ANT (ćwierć długości fali) bardzo zwiększa zasięg.

Sam tylko przełącza falę nośną, więc płytka używa biblioteki RadioHead (`RH_ASK`), żeby zamienić wiadomość w serię impulsów ze wzorem startowym i sumą kontrolną. Słyszy ją odbiornik 433 MHz na tej samej częstotliwości. Te same moduły są też na 315 MHz; para 315 MHz nie usłyszy pary 433 MHz. Nadają się do bezprzewodowych dzwonków, zdalnych włączników i prostych nadajników czujników.
