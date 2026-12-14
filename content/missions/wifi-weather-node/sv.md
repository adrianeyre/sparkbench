<!-- Mission 110. Words only: the circuit and checks are in wifi-weather-node.json. -->

## title

En väderstation med wifi

## summary

Skicka temperaturvärden över låtsas-wifi från kortet i NodeMCU-stil och se dem komma fram i Nätverksmonitorn.

## complete

Din väderstation är online. Värdena färdas över wifi till en server, som en sensor i ett smart hem. Inget lämnade din webbläsare: nätverket är på låtsas.

## step:add-sensor

**Kortet i NodeMCU-stil** har inbyggt wifi. Dess Program ansluter till ett låtsasnätverk och skickar sedan temperaturen till en server varannan sekund. Markera kortet för att läsa det.

Lägg till en **DHT22**. Koppla dess **VCC** till **3V3**, dess **DATA** till **D2** och dess **GND** till **GND**.

## step:run-it

Tryck på **Kör** och öppna **Nätverksmonitor**. Kortet ansluter till nätverket. Sedan dyker varje värde upp som en **POST** till **/weather**, med temperaturen i.

## tip:run-it

Tryck på **Kör** och öppna sedan **Nätverksmonitor** för att se vad kortet skickar.

## step:warm-it

Värm nu upp rummet. Markera **DHT22** och ställ in dess **Temperatur** på **30**. Nästa POST innehåller **t=30.0**.

## tip:warm-it

Markera DHT22 och ställ **Temperatur** på **30** medan kretsen kör.

## hint:sensor-not-wired

DHT22 behöver tre kablar: **VCC** till **3V3**, **DATA** till **D2** och **GND** till **GND**. Lämna dess tredje stift tomt.

## hint:nothing-sent

Inget har nått servern än. Låt det köra: det tar en liten stund att ansluta till nätverket. Öppna **Seriemonitor** för att se vad kortet säger.

## hint:not-warmer

Ställ DHT22:s **Temperatur** på exakt **30** och vänta sedan på nästa POST.

## deeper:post

En POST skickar data till en server. Här är innehållet `t=` och temperaturen, och servern svarar med en kod: 200 betyder att det sparades. En riktig väderstation skulle skicka till en server på internet. Sparkbench håller allt inne i din webbläsare.
