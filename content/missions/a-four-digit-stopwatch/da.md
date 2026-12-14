## title

Et stopur med fire cifre

## summary

Tæl minutter og sekunder på et display med fire cifre og et kolon i midten. Det har kun to signaltråde.

## complete

Stopuret tæller. De to tråde ligner I2C, men det er de ikke: TM1637-chippen har sit eget enkle signal, så to vilkårlige ben på boardet duer.

## step:add-display

Boardet har et **C**-program, der tæller sekunderne siden start. Vælg boardet for at læse det.

Tilføj **TM1637 4-cifret display**. Forbind **GND** til **GND**, **VCC** til **5V**, **CLK** til **D2** og **DIO** til **D3**.

## step:run-it

Tryk på **Kør**. Cifrene tæller op, med et kolon mellem minutterne og sekunderne.

## tip:run-it

Tryk på **Kør**, og se på cifrene.

## hint:needs-display

Træk et **TM1637 4-cifret display** fra skuffen **Dele**.

## hint:display-not-wired

Displayet skal have fire ledninger: **GND** til **GND**, **VCC** til **5V**, **CLK** til **D2** og **DIO** til **D3**.

## hint:display-dark

Displayet er mørkt. Tjek, at **CLK** og **DIO** ikke er byttet om, og tryk så på **Kør**.

## deeper:segments

Hvert ciffer er syv segmenter plus en prik. Chippen holder alle segmenterne tændt for dig, ét ciffer ad gangen, meget hurtigt. Boardet sender kun et tal en gang imellem. Kolonet er bare endnu et segment, der tændes af en bit i tallet.
