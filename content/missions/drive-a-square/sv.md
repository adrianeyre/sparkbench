<!-- Mission 114. Words only: the circuit and checks are in drive-a-square.json. -->

## title

Kör en kvadrat

## summary

Kör framåt, vrid dig ett kvarts varv och gör det fyra gånger: roboten ritar en kvadrat.

## complete

Din robot körde en kvadrat och hamnade nära där den startade. Varje sida var en rak körning. Varje hörn var ett kvarts varv på stället. Programmet bestämmer hur länge varje del pågår.

## step:join-right-motor

Det går inte att säga åt höger motor vilket håll den ska snurra än. Lägg till två kablar: en från kortets stift 8 till drivarens stift 10, och en från stift 2 till drivarens stift 15.

## step:square

Öppna **Arena** och tryck på **Kör**. Roboten kör framåt och svänger sedan vänster på stället, fyra gånger. Den ska passera målzonen i det bortre hörnet och vända sig ett helt varv.

## tip:square

Välj **Arena** ovanför Arbetsbänken och tryck sedan på **Kör**. Om du kör på Arbetsbänken står roboten på ett stöd, så den kan inte köra iväg. Om det händer, tryck på **Återställ** och kör igen på Arenan.

## hint:right-input-a-missing

Koppla kortets stift 8 till drivarens stift 10, där den genomskinliga ledtråden visar.

## hint:right-input-b-missing

Koppla kortets stift 2 till drivarens stift 15, där den genomskinliga ledtråden visar.

## hint:missed-corner

Roboten kom inte fram till det bortre hörnet. Kolla att båda hjulen snurrar framåt på de raka delarna.

## hint:not-turned-round

Roboten har inte vänt sig ett helt varv. Kolla att höger hjul snurrar framåt medan vänster snurrar bakåt i varje hörn.

## deeper:dead-reckoning

Roboten vet inte var den är. Den kör bara en viss tid och svänger en viss tid. Det kallas **dödräkning**. Små fel läggs ihop i varje hörn, så efter många kvadrater glider den iväg. Riktiga robotar kollar med sensorer, till exempel hjulräknare eller en kompass, för att hålla sig på rätt spår.
