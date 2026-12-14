<!-- Mission 110. Words only: the circuit and checks are in wifi-weather-node.json. -->

## title

En Wi-Fi-værstasjon

## summary

Send temperaturmålinger over Wi-Fi på liksom fra kortet i NodeMCU-stil, og se dem komme fram i nettverksmonitoren.

## complete

Værstasjonen din er på nett. Målingene reiser over Wi-Fi til en server, som en sensor i et smarthus. Ingenting forlot nettleseren din: nettverket er på liksom.

## step:add-sensor

**Kortet i NodeMCU-stil** har innebygd Wi-Fi. Programmet kobler seg til et nettverk på liksom, og sender så temperaturen til en server hvert annet sekund. Velg kortet for å lese det.

Legg til en **DHT22**. Koble **VCC** til **3V3**, **DATA** til **D2** og **GND** til **GND**.

## step:run-it

Trykk **Kjør** og åpne **Nettverksmonitor**. Kortet kobler seg til nettverket, og så dukker hver måling opp som en **POST** til **/weather**, med temperaturen i.

## tip:run-it

Trykk **Kjør**, og åpne så **Nettverksmonitor** for å se hva kortet sender.

## step:warm-it

Nå skal du varme opp rommet. Velg **DHT22** og sett **Temperatur** til **30**. Neste POST har **t=30.0** i seg.

## tip:warm-it

Velg DHT22 og sett **Temperatur** til **30** mens det kjører.

## hint:sensor-not-wired

DHT22 trenger tre ledninger: **VCC** til **3V3**, **DATA** til **D2** og **GND** til **GND**. La den tredje pinnen være tom.

## hint:nothing-sent

Ingenting har kommet fram til serveren ennå. La det kjøre: det tar litt tid å koble seg til nettverket. Åpne **Seriemonitor** for å se hva kortet sier.

## hint:not-warmer

Sett **Temperatur** på DHT22 til nøyaktig **30**, og vent så på neste POST.

## deeper:post

En POST sender data til en server. Her er innholdet `t=` og temperaturen, og serveren svarer med en kode: 200 betyr at det ble lagret. En ekte værstasjon ville sendt til en server på internett. Sparkbench holder alt inne i nettleseren din.
