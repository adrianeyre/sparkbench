## title

Achtergrondverlichting en hun weerstanden

## summary

De pin voor de achtergrondverlichting van een scherm is een belasting met een eigen weerstand binnenin. Zet er een weerstand voor en bereken de spanning op de pin.

## question:nokia-backlight-pin

Een Nokia 5110 werkt op 3,3 V. Een weerstand van 100 Ω loopt van 3,3 V naar de pin voor de achtergrondverlichting. De verlichting heeft binnenin 330 Ω. Hoeveel spanning staat er op de pin voor de achtergrondverlichting?

## explain:nokia-backlight-pin

De twee weerstanden vormen een spanningsdeler: 100 Ω boven 330 Ω. De pin krijgt 330 ÷ 430 van 3,3 V, ongeveer 2,5 V.

## question:st7735-backlight-pin

Een tft van 1,8" zit op 5 V. Een weerstand van 300 Ω loopt van 5 V naar de led-pin. De achtergrondverlichting neemt stroom op als 150 Ω. Hoeveel spanning staat er op de led-pin?

## explain:st7735-backlight-pin

Het is een spanningsdeler: 300 Ω boven 150 Ω. De pin krijgt 150 ÷ 450 van 5 V, ongeveer 1,7 V. De achtergrondverlichting zou zwak zijn.

## question:ili9341-backlight-pin

Een tft van 2,4" zit op 5 V. Een weerstand van 100 Ω loopt van 5 V naar de led-pin. De grote achtergrondverlichting neemt stroom op als 68 Ω. Hoeveel spanning staat er op de led-pin?

## explain:ili9341-backlight-pin

Het is een spanningsdeler: 100 Ω boven 68 Ω. De pin krijgt 68 ÷ 168 van 5 V, ongeveer 2,0 V. Het grote scherm neemt meer stroom op dan het kleine, dus dezelfde weerstand laat meer spanning vallen.

## question:lcd1602-backlight-current

De achtergrondverlichting van een lcd van 16×2 heeft binnenin een weerstand van 100 Ω, dan een witte led waarover ongeveer 3 V valt. Een weerstand van 220 Ω loopt van 5 V naar de A-pin, en K gaat naar 0 V. Ongeveer welke stroom loopt er?

## explain:lcd1602-backlight-current

De weerstanden tellen op tot 320 Ω. De led neemt ongeveer 3 V, dus er blijft 2 V over voor de weerstanden. 2 ÷ 320 is ongeveer 6 mA. Het echte antwoord wijkt iets af, want de spanningsval van een led verandert met de stroom.

## question:lcd2004-supply-current

Een lcd van 20×4 met backpack neemt stroom op als een weerstand van 200 Ω. Een weerstand van 100 Ω zit tussen 5 V en de VCC. Welke stroom loopt er?

## explain:lcd2004-supply-current

De twee weerstanden staan in serie: samen 300 Ω. 5 V ÷ 300 Ω is ongeveer 17 mA. De achtergrondverlichting is daar het grootste deel van.
