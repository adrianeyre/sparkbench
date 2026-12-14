<!-- Mission 110. Words only: the circuit and checks are in wifi-weather-node.json. -->

## title

En Wi-Fi-vejrstation

## summary

Send temperaturmålinger over opdigtet Wi-Fi fra boardet i NodeMCU-stil, og se dem komme frem i Netværksmonitor.

## complete

Din vejrstation er online. Dens målinger rejser over Wi-Fi til en server, ligesom en sensor i et smart hjem. Intet forlod din browser: netværket er opdigtet.

## step:add-sensor

**Boardet i NodeMCU-stil** har Wi-Fi indbygget. Dets program går på et opdigtet netværk og sender så temperaturen til en server hvert andet sekund. Vælg boardet for at læse det.

Tilføj en **DHT22**. Forbind dens **VCC** med **3V3**, dens **DATA** med **D2** og dens **GND** med **GND**.

## step:run-it

Tryk på **Kør**, og åbn **Netværksmonitor**. Boardet går på netværket, og så dukker hver måling op som en **POST** til **/weather** med temperaturen i.

## tip:run-it

Tryk på **Kør**, og åbn så **Netværksmonitor** for at se, hvad boardet sender.

## step:warm-it

Varm nu rummet op. Vælg **DHT22**, og sæt dens **Temperatur** til **30**. Den næste POST har **t=30.0** med.

## tip:warm-it

Vælg DHT22'en, og sæt **Temperatur** til **30**, mens den kører.

## hint:sensor-not-wired

DHT22'en skal have tre ledninger: **VCC** til **3V3**, **DATA** til **D2** og **GND** til **GND**. Lad dens tredje ben være tomt.

## hint:nothing-sent

Der er ikke nået noget frem til serveren endnu. Lad den køre: det tager et øjeblik at komme på netværket. Åbn **Serial-monitor** for at se, hvad boardet siger.

## hint:not-warmer

Sæt DHT22'ens **Temperatur** til præcis **30**, og vent så på den næste POST.

## deeper:post

En POST sender data til en server. Her er indholdet `t=` og temperaturen, og serveren svarer med en kode: 200 betyder, at den blev gemt. En rigtig vejrstation ville sende til en server på internettet. Sparkbench holder det hele inde i din browser.
