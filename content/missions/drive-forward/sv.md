<!-- Mission 112. Words only: the circuit and checks are in drive-forward.json. -->

## title

Kör framåt

## summary

Sätt in motordrivaren i en robot och se den köra till en målzon på Arenan.

## complete

Din robot körde framåt in på målzonen. Båda hjulen snurrade framåt lika fort, så den åkte rakt. På vägen tittade huvudet åt vänster och åt höger.

## step:add-driver

Roboten behöver en **motordrivare** mellan kortet och motorerna. Ett stift på kortet kan inte ge en motor tillräckligt med ström, men drivaren kan det. Sätt motordrivarens krets över mitten på kopplingsdäcket. Kablarna till den sitter redan där.

## step:drive

Öppna **Arena** och tryck på **Kör**. Roboten kör framåt i två sekunder. Den ska stanna på den gröna målzonen och titta åt vänster och höger på vägen.

## tip:drive

Välj **Arena** ovanför Arbetsbänken och tryck sedan på **Kör**. Om du kör på Arbetsbänken står roboten på ett stöd, så den kan inte köra iväg. Om det händer, tryck på **Återställ** och kör igen på Arenan.

## hint:needs-driver

Hämta motordrivarens krets i lådan med delar.

## hint:left-motor-not-on-driver

Kabeln från vänster motor måste nå drivarens stift 3. Sätt kretsen där den genomskinliga ledtråden visar.

## hint:right-motor-not-on-driver

Kabeln från höger motor måste nå drivarens stift 11. Sätt kretsen där den genomskinliga ledtråden visar.

## hint:driver-not-on-board

Drivarens stift 2 måste kopplas till kortets stift 4. Sätt kretsen där den genomskinliga ledtråden visar.

## hint:missed-goal

Roboten kom inte fram till målzonen. Kolla att körningen startade på Arenan och att båda hjulen snurrar framåt.

## hint:head-still

Huvudet vred sig inte. Kolla kabeln från kortets stift 9 till servot.

## deeper:h-bridge

Inne i motordrivaren finns två **H-bryggor**, en för varje motor. En H-brygga har fyra brytare runt motorn. Slut ett par, så går strömmen åt ena hållet och motorn snurrar framåt. Slut det andra paret, så går strömmen åt andra hållet och motorn snurrar bakåt. Kortet väljer bara vilket par som är slutet. Strömmen kommer från batteriet.
