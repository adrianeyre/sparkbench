## title

Een stopwatch met vier cijfers

## summary

Tel minuten en seconden op een display met vier cijfers en een dubbele punt in het midden. Het heeft maar twee signaaldraden.

## complete

De stopwatch telt. De twee draden lijken op I2C, maar zijn het niet: de TM1637-chip heeft zijn eigen simpele signaal, dus twee willekeurige pins op het board voldoen.

## step:add-display

Het board heeft een **C**-programma dat de seconden telt sinds de start. Selecteer het board om het te lezen.

Voeg het **4-cijferige TM1637-display** toe. Sluit **GND** aan op **GND**, **VCC** op **5V**, **CLK** op **D2** en **DIO** op **D3**.

## step:run-it

Druk op **Start**. De cijfers tellen op, met een dubbele punt tussen de minuten en de seconden.

## tip:run-it

Druk op **Start** en kijk naar de cijfers.

## hint:needs-display

Sleep een **4-cijferig TM1637-display** uit de la **Onderdelen**.

## hint:display-not-wired

Het display heeft vier draden nodig: **GND** naar **GND**, **VCC** naar **5V**, **CLK** naar **D2** en **DIO** naar **D3**.

## hint:display-dark

Het display is donker. Controleer of **CLK** en **DIO** niet verwisseld zijn en druk dan op **Start**.

## deeper:segments

Elk cijfer bestaat uit zeven segmenten, plus een punt. De chip houdt alle segmenten voor je aan, één cijfer tegelijk, heel snel. Het board stuurt maar af en toe een getal. De dubbele punt is gewoon nog een segment, dat wordt ingeschakeld door één bit in het getal.
