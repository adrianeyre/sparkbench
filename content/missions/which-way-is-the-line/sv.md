<!-- Mission 116. Words only: the circuit and checks are in which-way-is-the-line.json. -->

## title

Åt vilket håll är linjen?

## summary

Sätt en linjesensorlist under roboten. Den ser på vilken sida den svarta linjen är, och roboten svänger mot den.

## complete

Din robot hittade linjen och följde den ända till slutet. I början var det bara sensorn till vänster om mitten som såg tejpen. Programmet stoppade det vänstra hjulet, så roboten svängde åt vänster in på linjen.

## step:add-array

Lägg till **5-kanalig linjesensorlist**. Dess fem sensorer sitter på rad under robotens framsida. Varje utgång blir HIGH över en svart linje. Kablarna till kortet finns redan där.

## step:find-the-line

Öppna **Arena** och tryck på **Kör**. Roboten startar strax till höger om linjen. Den ska svänga åt vänster in på linjen och sedan följa den till målzonen i slutet.

## tip:find-the-line

Välj **Arena** ovanför Arbetsbänken och tryck sedan på **Kör**. Om du kör på Arbetsbänken står roboten på ett stöd, så den kan inte köra iväg. Om det händer, tryck på **Återställ** och kör igen på Arenan.

## hint:needs-array

Hämta den 5-kanaliga linjesensorlisten i lådan med delar.

## hint:array-unpowered

Listens VCC måste kopplas till kortets 5V. Sätt listen där den genomskinliga ledtråden visar.

## hint:left-not-on-board

Listens utgång D2 måste kopplas till kortets stift 3. Sätt listen där den genomskinliga ledtråden visar.

## hint:middle-not-on-board

Listens utgång D3 måste kopplas till kortets stift 10. Sätt listen där den genomskinliga ledtråden visar.

## hint:right-not-on-board

Listens utgång D4 måste kopplas till kortets stift 11. Sätt listen där den genomskinliga ledtråden visar.

## hint:missed-the-end

Roboten kom inte fram till slutet av linjen. Kolla att körningen sker på Arenan.

## hint:lost-the-line

Roboten körde av linjen. Kolla listens kablar: den vänstra sensorn måste gå till stift 3 och den högra till stift 11.

## deeper:infrared-reflection

Varje sensor har en infraröd lysdiod och en ljussensor bredvid varandra. Vit tejp och ett ljust golv skickar tillbaka det mesta av ljuset. Svart tejp suger upp det. En komparator på listen gör om varje mätning till HIGH (mörkt) eller LOW (ljust). Ratten **Känslighet** bestämmer var den slår om.
