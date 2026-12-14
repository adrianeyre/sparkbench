## title

Een bal op de SPI-OLED

## summary

Deze OLED heeft zeven pinnen, geen vier. Sluit hem aan op de SPI-pinnen van het bord en laat een bal over het scherm rollen.

## complete

De bal rolt. SPI gebruikt een klokdraad en een datadraad, plus drie extra: één om het scherm te kiezen, één om te zeggen "dit is een commando of een punt", en één om het te resetten. Het is sneller dan I2C, maar heeft meer draden nodig.

## step:add-power

Het bord heeft een **C**-programma dat een bal laat rollen. Selecteer het bord om het te lezen.

Voeg het **OLED-scherm (SPI, 7 pinnen)** toe. Verbind **GND** met **GND** en **VCC** met **5V**. Dan de vijf signaaldraden. **SCK** (de klok) gaat naar **D13** en **MOSI** (de data) naar **D11**. **CS** gaat naar **D10**, **DC** naar **D9** en **RES** naar **D8**.

## step:run-it

Druk op **Start**. De bal rolt over het scherm.

## tip:run-it

Druk op **Start** en kijk naar de OLED.

## hint:needs-oled

Sleep een **OLED-scherm (SPI, 7 pinnen)** uit de lade **Onderdelen**.

## hint:oled-not-powered

De OLED heeft **GND** op **GND** en **VCC** op **5V** nodig.

## hint:oled-not-wired

Controleer de vijf signaaldraden: **SCK** naar **D13**, **MOSI** naar **D11**, **CS** naar **D10**, **DC** naar **D9** en **RES** naar **D8**.

## hint:oled-blank

Het scherm toont nog niets. Controleer of **SCK** en **MOSI** niet verwisseld zijn en druk dan op **Start**.

## deeper:spi

Bij SPI stuurt het bord, de master, bits over MOSI, en één puls op SCK zegt "lees er nu één". Chip select, CS, gaat laag om alleen dit scherm wakker te maken, zodat meerdere onderdelen SCK en MOSI kunnen delen.
