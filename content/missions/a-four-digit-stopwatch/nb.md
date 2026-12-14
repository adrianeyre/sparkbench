## title

Et stoppeklokke med fire sifre

## summary

Tell minutter og sekunder på en display med fire sifre og kolon i midten. Den har bare to signalledninger.

## complete

Stoppeklokken teller. De to ledningene ligner på I2C, men det er de ikke: TM1637-brikken har sitt eget enkle signal, så to hvilke som helst pinner på kortet går fint.

## step:add-display

Kortet har et **C**-program som teller sekundene siden start. Velg kortet for å lese det.

Legg til **TM1637 4-sifret display**. Koble **GND** til **GND**, **VCC** til **5V**, **CLK** til **D2** og **DIO** til **D3**.

## step:run-it

Trykk på **Kjør**. Sifrene teller oppover, med et kolon mellom minuttene og sekundene.

## tip:run-it

Trykk på **Kjør** og se på sifrene.

## hint:needs-display

Dra et **TM1637 4-sifret display** fra skuffen **Deler**.

## hint:display-not-wired

Displayet trenger fire ledninger: **GND** til **GND**, **VCC** til **5V**, **CLK** til **D2** og **DIO** til **D3**.

## hint:display-dark

Displayet er mørkt. Sjekk at **CLK** og **DIO** ikke er byttet om, og trykk så på **Kjør**.

## deeper:segments

Hvert siffer er sju segmenter, pluss en prikk. Brikken holder alle segmentene tent for deg, ett siffer om gangen, veldig fort. Kortet sender bare et tall nå og da. Kolonet er bare ett segment til, som slås på av en bit i tallet.
