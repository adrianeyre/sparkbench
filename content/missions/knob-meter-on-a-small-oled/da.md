## title

Knapmåler på en lille OLED

## summary

En knap sætter et tal fra 0 til 1023. Vis det på en smal OLED, der kun er 32 prikker høj, med en bjælke, der fyldes tilsvarende.

## complete

Den lille skærm følger knappen. Enhver OLED på denne ledningsføring ville virke: de deler alle fire ledninger, strøm, jord, SCL og SDA, og Programmet vælger skærmstørrelsen.

## step:add-oled

Boardet har et **C**-program, og en knap er allerede koblet til **A0**. Vælg boardet for at læse Programmet.

Tilføj en **128×32 OLED**. Enhver lille OLED fra skuffen **Dele** duer, men brug denne. Forbind **GND** til **GND**, **VCC** til **5V**, **SDA** til **A4** og **SCL** til **A5**.

## step:turn-it

Tryk på **Kør**. Tallet og bjælken følger knappen. Drej knappen helt op: bjælken fylder hele skærmen.

## tip:turn-it

Tryk på **Kør**, og drej så knappen op.

## hint:needs-oled

Træk en **128×32 OLED** fra skuffen **Dele**.

## hint:oled-not-wired

OLED'en skal have fire ledninger: **GND** til **GND**, **VCC** til **5V**, **SDA** til **A4** og **SCL** til **A5**.

## hint:oled-blank

Skærmen viser ikke noget endnu. Tjek, at **SDA** og **SCL** ikke er byttet om, og tryk så på **Kør**.

## deeper:sizes

128×32 OLED'en har 128 prikker på tværs og 32 ned: halvdelen af højden på den almindelige 128×64. Den bruger samme chip og de samme fire ledninger. Kun Programmet ændrer sig: der står 32 i stedet for 64.
