## title

Ett stoppur med fyra siffror

## summary

Räkna minuter och sekunder på en display med fyra siffror och kolon i mitten. Den har bara två signaltrådar.

## complete

Stoppuret räknar. De två trådarna ser ut som I2C, men det är de inte: TM1637-kretsen har sin egen enkla signal, så vilka två ben som helst på kortet duger.

## step:add-display

Kortet har ett **C**-program som räknar sekunderna sedan start. Markera kortet för att läsa det.

Lägg till **TM1637 4-siffrig display**. Koppla **GND** till **GND**, **VCC** till **5V**, **CLK** till **D2** och **DIO** till **D3**.

## step:run-it

Tryck på **Kör**. Siffrorna räknar uppåt, med ett kolon mellan minuterna och sekunderna.

## tip:run-it

Tryck på **Kör** och titta på siffrorna.

## hint:needs-display

Dra en **TM1637 4-siffrig display** från lådan **Delar**.

## hint:display-not-wired

Displayen behöver fyra kablar: **GND** till **GND**, **VCC** till **5V**, **CLK** till **D2** och **DIO** till **D3**.

## hint:display-dark

Displayen är mörk. Kontrollera att **CLK** och **DIO** inte är ombytta och tryck sedan på **Kör**.

## deeper:segments

Varje siffra är sju segment, plus en prick. Kretsen håller alla segment tända åt dig, en siffra i taget, mycket snabbt. Kortet skickar bara ett tal då och då. Kolonet är bara ännu ett segment, som slås på av en bit i talet.
