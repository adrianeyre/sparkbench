<!-- Mission 109. Words only: the circuit and checks are in pico-weather-screen.json. -->

## title

En väderskärm med Pico i Python

## summary

Bygg en liten väderskärm: ett Program i Python på kortet i Pico-stil läser av en DHT22 och ritar värdet på en OLED-skärm.

## complete

Din väderskärm fungerar. En sensor, en skärm och några rader Python: så visar en termostat hemma hur det är i rummet.

## step:add-sensor

**Kortet i Pico-stil** har ett Program i **Python** inläst. Markera kortet för att läsa det. Varannan sekund frågar Programmet en **DHT22** om temperaturen och luftfuktigheten (hur fuktig luften är). Sedan ritar det upp dem på en skärm.

Lägg först till **DHT22**. Koppla dess **VCC** till **3V3**, dess **DATA** till **GP15** och dess **GND** till **GND**.

## step:add-screen

Lägg nu till **OLED-skärmen**. Den pratar över **I2C**: två kablar, **SDA** för data och **SCL** för klockan. Koppla **GND** till **GND**, **VCC** till **3V3**, **SCL** till **GP5** och **SDA** till **GP4**.

## step:run-it

Tryck på **Kör**. Efter en liten stund visar skärmen temperaturen och luftfuktigheten. Markera DHT22 och ändra dess **Temperatur**: skärmen hänger med två sekunder senare.

## tip:run-it

Tryck på **Kör** och titta på OLED-skärmen.

## hint:sensor-not-wired

DHT22 har tre kablar att koppla: **VCC** till **3V3**, **DATA** till **GP15** och **GND** till **GND**. Dess tredje stift lämnas tomt.

## hint:screen-not-wired

Skärmen behöver fyra kablar: **GND** till **GND**, **VCC** till **3V3**, **SCL** till **GP5** och **SDA** till **GP4**. Kolla att SDA och SCL inte har bytt plats.

## hint:screen-blank

Skärmen visar inget värde än. Låt det köra en liten stund till. Om den förblir tom, läs felet under koden: det säger vilken rad som gick fel.

## deeper:one-wire

DHT22 skickar hela sitt värde på en enda DATA-kabel: 40 bitar av korta och långa pulser. `sensor.measure()` ber om ett värde och avkodar pulserna. Sensorn behöver ungefär två sekunder mellan varje mätning, så Programmet sover i två sekunder.

## deeper:i2c

Med I2C kan många Komponenter dela på samma två kablar. Var och en har en adress, och skärmen svarar på 0x3C. Programmet nämner aldrig adressen: `SSD1306_I2C` använder 0x3C om du inte anger en annan.
