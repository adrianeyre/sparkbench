## title

Motorstroom meten met een ACS712

## summary

Een ACS712 voert de stroom van een belasting en geeft een spanning die de stroom volgt. Een bord leest die spanning en rekent de stroom uit.

## complete

Je stroommeter werkt. De hele stroom van de motor loopt door de ACS712. De OUT-pin rust op de helft van de voeding, 2,5 V, en verschuift 185 mV per ampère. Het bord leest OUT op zijn pin A0 en rekent de milliampère uit.

## step:add-motor

De **ACS712-stroomsensor** staat al op de Werkbank, aangesloten op het bord. Zijn IP+ zit op de rode draad en zijn IP− wacht op een belasting. Voeg een **DC-motor** toe. Zijn +-pootje gaat in de kolom waar de IP−-draad van de ACS712 eindigt. Zijn −-pootje gaat bij de zwarte draad.

## step:run-motor

Druk op **Start** en open de **Seriële monitor**. De motor start en het bord drukt zijn stroom af in milliampère.

## tip:run-motor

Druk op **Start** en open de **Seriële monitor**.

## hint:needs-motor

Sleep een **DC-motor** uit de lade **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct verbonden. Haal de draad weg die ze verbindt.

## hint:motor-not-on-ipm

Het +-pootje van de motor moet een kolom delen met het einde van de IP−-draad van de ACS712.

## hint:motor-not-to-minus

Het −-pootje van de motor moet een kolom delen met de zwarte draad.

## hint:out-not-on-a0

De OUT-draad van de ACS712 moet pin **A0** van het bord bereiken. Hij is al aangesloten: verplaats hem niet.

## hint:no-reading

Het bord heeft geen meting afgedrukt. Druk op **Start** en controleer of de motor op zijn plek zit.

## hint:motor-turns

De motorstroom klopt nog niet.

## hint:motor-not-fed

Er komt geen stroom bij de motor. Controleer of beide pootjes in de juiste kolommen zitten.

## deeper:half-supply

De sensor kan stroom in beide richtingen meten, dus nulstroom zit in het midden van het bereik: 2,5 V. Een onderdeel van 5 A verschuift 185 mV per ampère, van ongeveer 1,6 V bij −5 A tot 3,4 V bij +5 A. Een bord met een 10-bits lezer ziet stapjes van ongeveer 26 mA.
