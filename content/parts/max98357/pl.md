<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX98357** to mały wzmacniacz klasy D z wejściem I2S. Płytka wysyła mu dźwięk jako liczby, próbka po próbce, trzema przewodami: zegarem bitów (**BCLK**), zegarem lewo-prawo (**LRC**, zwanym też wyborem słowa) i danymi (**DIN**). Układ zamienia liczby z powrotem w dźwięk i zasila głośnik 4 do 8 Ω mocą do 3 W, bez innych części i bez analogowych przewodów, które mogłyby łapać brum.

Siedzi na małej płytce z siedmiopinowym złączem (LRC, BCLK, DIN, GAIN, SD, GND i Vin) i dwutorowym zaciskiem śrubowym na głośnik. Pracuje na 2,5 do 5,5 V. **SD** wybiera napięciem, co gra: niepodłączony średnią lewego i prawego kanału; połączony z Vin lewy; przez rezystor prawy; połączony z GND wyłącza się. **GAIN** ustawia głośność: niepodłączony to 9 dB, do GND 12 dB, do Vin 6 dB, a przez 100 kΩ do GND albo Vin 15 dB albo 3 dB.

Nadaje się do projektów z ESP32, które mówią albo grają dźwięk: alarmów, efektów dźwiękowych, mowy i radia internetowego. BCLK i LRC nie mogą być zamienione, a DIN idzie do pinu, na którym nadaje płytka.
