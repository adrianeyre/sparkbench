## title

Een hartslag vinden

## summary

Een MAX30102 schijnt licht in een vingertop en ziet het zwakker worden bij elke hartslag. Een bordje telt de slagen.

## complete

Je hartslagmeter werkt. Bloed neemt meer licht op elke keer dat het hart het door je vinger duwt. De MAX30102 stuurt de lichtmetingen via I2C naar het bordje. Het bordje vindt de dalen, meet de tijd ertussen en print de slagen per minuut.

## step:add-sensor

Voeg een **MAX30102 hartslagsensor** toe. Zijn VIN gaat naar de **5V**-pin van het bordje en zijn GND naast de zwarte draad. Zijn SDA gaat naar **A4** en zijn SCL naar **A5**.

## step:put-a-finger-on

Druk op **Start** en open de **Seriële monitor**. Selecteer de sensor en zet **Vinger op de sensor** aan. Na een paar slagen print het bordje de slagen per minuut.

## tip:put-a-finger-on

Druk op **Start**, selecteer dan de sensor en zet **Vinger op de sensor** aan.

## hint:needs-sensor

Sleep een **MAX30102 hartslagsensor** uit de lade **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:vin-not-to-5v

De VIN van de sensor moet in dezelfde kolom zitten als de **5V**-pin van het bordje.

## hint:gnd-not-to-minus

De GND van de sensor moet in dezelfde kolom zitten als de zwarte draad.

## hint:sda-not-on-a4

De SDA van de sensor moet in dezelfde kolom zitten als de **A4**-pin van het bordje.

## hint:scl-not-on-a5

De SCL van de sensor moet in dezelfde kolom zitten als de **A5**-pin van het bordje.

## hint:no-beats

Het bordje heeft nog geen slag gevonden. Druk op **Start**, zet **Vinger op de sensor** aan en wacht een paar seconden.

## deeper:red-and-infrared

De MAX30102 heeft een rode led en een infraroodled. Bloed dat zuurstof draagt neemt ze verschillend op. Door de twee metingen te vergelijken kun je zien hoeveel zuurstof het bloed draagt. Deze missie telt alleen slagen met het infraroodlicht.
