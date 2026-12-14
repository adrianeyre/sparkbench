<!-- Mission 110. Words only: the circuit and checks are in wifi-weather-node.json. -->

## title

Een wifi-weerstation

## summary

Stuur temperatuurmetingen via nep-wifi vanaf het NodeMCU-achtige bord, en kijk hoe ze aankomen in de Netwerkmonitor.

## complete

Je weerstation is online. Zijn metingen reizen via wifi naar een server, net als een slimme sensor in huis. Er ging niets buiten je browser: het netwerk is nep.

## step:add-sensor

Het **NodeMCU-achtige bord** heeft ingebouwde wifi. Zijn programma maakt verbinding met een nepnetwerk en stuurt dan elke twee seconden de temperatuur naar een server. Selecteer het bord om het te lezen.

Voeg een **DHT22** toe. Verbind zijn **VCC** met **3V3**, zijn **DATA** met **D2** en zijn **GND** met **GND**.

## step:run-it

Druk op **Start** en open de **Netwerkmonitor**. Het bord maakt verbinding met het netwerk. Daarna verschijnt elke meting als een **POST** naar **/weather**, met de temperatuur erin.

## tip:run-it

Druk op **Start** en open dan de **Netwerkmonitor** om te zien wat het bord stuurt.

## step:warm-it

Maak de kamer nu warmer. Selecteer de **DHT22** en zet zijn **Temperatuur** op **30**. De volgende POST bevat **t=30.0**.

## tip:warm-it

Selecteer de DHT22 en zet **Temperatuur** op **30** terwijl het circuit loopt.

## hint:sensor-not-wired

De DHT22 heeft drie draden nodig: **VCC** naar **3V3**, **DATA** naar **D2** en **GND** naar **GND**. Laat zijn derde pin leeg.

## hint:nothing-sent

Er is nog niets bij de server aangekomen. Laat het lopen: verbinden met het netwerk duurt even. Open de **Seriële monitor** om te zien wat het bord zegt.

## hint:not-warmer

Zet de **Temperatuur** van de DHT22 op precies **30** en wacht dan op de volgende POST.

## deeper:post

Een POST stuurt gegevens naar een server. Hier is de inhoud `t=` met de temperatuur, en de server antwoordt met een code: 200 betekent dat het is opgeslagen. Een echt weerstation zou naar een server op internet sturen. Sparkbench houdt alles binnen je browser.
