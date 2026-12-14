## title

Ljus vid strömavbrott

## summary

Håll en lampa tänd under ett strömavbrott med en batteribackup och en växelriktare.

## complete

Lampan lyste genom hela strömavbrottet. Elnätet laddade batteriet, och växelriktaren driver lampan från det. Det här är en simulering. Arbeta aldrig med riktiga elinstallationer: det är ett jobb för en behörig elektriker.

## step:add-backup

Lägg till en **batteribackup**. Koppla dess fas och nolla till elnätet och tryck på **Kör**. Dess gröna lampa visar att batteriet laddas.

## step:add-inverter

Lägg till en **växelriktare** med sin DC-ingång på batteriets + och −, och en **lamphållare** på dess fas och nolla. Markera elnätet och avmarkera **Slå på**, tryck sedan på **Kör**.

## tip:add-backup

Lägg till en batteribackup med sin fas på den bruna fasledningen och sin nolla på den blå nollan.

## tip:add-inverter

Lägg till en växelriktare med sin DC-ingång på batteriets + och −. Lägg sedan till en lamphållare på växelriktarens fas och nolla.

## hint:no-backup

Lägg till en batteribackup med sin fas på den bruna fasledningen och sin nolla på den blå nollan.

## hint:not-charging

Den gröna laddlampan är släckt. Är backupen ansluten till elnätet? Tryck på **Kör**.

## hint:no-inverter

Lägg till en växelriktare med sin DC-ingång på batteriets + och −. Lägg sedan till en lamphållare på växelriktarens fas och nolla.

## hint:mains-on

Gör ett strömavbrott: markera elnätet och avmarkera **Slå på**.

## hint:lamp-dark

Lampan är släckt. Sitter växelriktaren mellan batteriet och lampan?

## deeper:always-on

Lampan går hela tiden genom växelriktaren, med eller utan elnät. Därför blinkar ingenting när elnätet går ner. Bara laddningen stannar.
