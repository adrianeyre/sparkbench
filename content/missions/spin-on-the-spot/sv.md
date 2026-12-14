<!-- Mission 113. Words only: the circuit and checks are in spin-on-the-spot.json. -->

## title

Snurra på stället

## summary

Snurra ett hjul framåt och det andra bakåt, så snurrar roboten runt där den står.

## complete

Din robot snurrade runt på stället. Hjulen snurrade lika fort men åt olika håll, så robotens mitt stod still. Så svänger en robot med två drivna hjul utan att flytta sig.

## step:join-enables

Motordrivaren fungerar bara när dess **enable**-stift är HIGH. Kortet sätter sina stift 5 och 6 till HIGH. Lägg till två kablar: en från kortets stift 5 till drivarens stift 1, och en från stift 6 till drivarens stift 9.

## step:spin

Öppna **Arena** och tryck på **Kör**. Vänster hjul snurrar bakåt och höger hjul framåt. Se roboten snurra runt minst en gång, utan att åka iväg.

## tip:spin

Välj **Arena** ovanför Arbetsbänken och tryck sedan på **Kör**. Om du kör på Arbetsbänken står roboten på ett stöd, så den kan inte köra iväg. Om det händer, tryck på **Återställ** och kör igen på Arenan.

## hint:left-enable-missing

Koppla kortets stift 5 till drivarens stift 1, där den genomskinliga ledtråden visar.

## hint:right-enable-missing

Koppla kortets stift 6 till drivarens stift 9, där den genomskinliga ledtråden visar.

## hint:not-spinning

Roboten har inte snurrat ett helt varv än. Kolla att körningen är på Arenan och att båda enable-kablarna sitter i.

## hint:wandered-off

Roboten åkte iväg i stället för att snurra där den står. Båda hjulen måste snurra lika fort, åt olika håll.

## deeper:turn-radius

När båda hjulen snurrar åt samma håll men olika fort, kör roboten i en kurva. Ju större skillnad, desto snävare kurva. När farterna är lika stora och åt olika håll krymper kurvan till en punkt: mitten av axeln. Det är att snurra på stället.
