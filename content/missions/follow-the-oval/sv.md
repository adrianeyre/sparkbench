<!-- Mission 117. Words only: the circuit and checks are in follow-the-oval.json. -->

## title

Följ ovalen

## summary

Koppla listens vänstra och högra sensor till kortet, så kör roboten hela vägen runt en oval av svart tejp.

## complete

Din robot körde ett helt varv runt ovalen utan att tappa linjen. På raksträckorna såg mittsensorn tejpen. I kurvorna gled tejpen in under en sidosensor, och roboten svängde åt det hållet.

## step:join-sides

Programmet kan inte se sensorerna på var sida om mitten än. Lägg till två kablar: en från listens **D2** till kortets stift 3, och en från **D4** till stift 11.

## step:lap

Öppna **Arena** och tryck på **Kör**. Roboten ska köra hela vägen runt ovalen och tillbaka dit den startade, med sensorerna över linjen hela tiden.

## tip:lap

Välj **Arena** ovanför Arbetsbänken och tryck sedan på **Kör**. Om du kör på Arbetsbänken står roboten på ett stöd, så den kan inte köra iväg. Om det händer, tryck på **Återställ** och kör igen på Arenan.

## hint:left-missing

Koppla listens D2 till kortets stift 3, där den genomskinliga ledtråden visar.

## hint:right-missing

Koppla listens D4 till kortets stift 11, där den genomskinliga ledtråden visar.

## hint:lost-the-line

Roboten körde av linjen i en kurva. Den kan bara svänga när en sidosensor talar om för kortet var linjen är. Kolla båda kablarna.

## hint:no-lap

Roboten har inte kommit runt till starten än. Låt den fortsätta köra på Arenan, och kolla att den följer kurvorna.

## deeper:bang-bang

Det här programmet stoppar bara ett hjul eller kör med båda. Det styr aldrig mjukt. Det kallas **av-på**-reglering, som ett element som antingen är på eller av. Det fungerar, men roboten vickar. Bättre linjeföljare använder de analoga utgångarna för att styra mer ju längre linjen är från mitten.
