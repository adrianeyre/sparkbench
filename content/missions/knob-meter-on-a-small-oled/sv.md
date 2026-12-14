## title

Rattmätare på en liten OLED

## summary

En ratt ställer in ett tal från 0 till 1023. Visa det på en smal OLED som bara är 32 punkter hög, med en stapel som fylls i motsvarande grad.

## complete

Den lilla skärmen följer ratten. Vilken OLED som helst med den här kopplingen skulle fungera: alla delar fyra kablar, ström, jord, SCL och SDA, och Programmet väljer skärmstorleken.

## step:add-oled

Kortet har ett **C**-program, och en ratt är redan kopplad till **A0**. Markera kortet för att läsa Programmet.

Lägg till en **OLED-skärm (128×32)**. Vilken liten OLED som helst från lådan **Delar** går bra, men använd den här. Koppla **GND** till **GND**, **VCC** till **5V**, **SDA** till **A4** och **SCL** till **A5**.

## step:turn-it

Tryck på **Kör**. Talet och staplen följer ratten. Vrid ratten hela vägen upp: staplen fyller skärmen.

## tip:turn-it

Tryck på **Kör** och vrid sedan upp ratten.

## hint:needs-oled

Dra en **OLED-skärm (128×32)** från lådan **Delar**.

## hint:oled-not-wired

OLED-skärmen behöver fyra kablar: **GND** till **GND**, **VCC** till **5V**, **SDA** till **A4** och **SCL** till **A5**.

## hint:oled-blank

Skärmen visar inget än. Kolla att **SDA** och **SCL** inte är ombytta och tryck sedan på **Kör**.

## deeper:sizes

OLED-skärmen 128×32 har 128 punkter på bredden och 32 på höjden: halva höjden jämfört med den vanliga 128×64. Den använder samma krets och samma fyra kablar. Bara Programmet ändras: det säger 32 i stället för 64.
