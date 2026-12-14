## title

Lys ved strømbrudd

## summary

En batteribackup lades fra strømnettet. Når nettet faller ut, holder batteriet lyset tent.

## overview

Ved et **strømbrudd** faller strømnettet ut. Lamper, kjøleskap og rutere stopper alle sammen.

En **batteribackup** løser det. Så lenge det er strøm, lader den et stort batteri. Batteriet driver en **inverter**, som lager nettstrøm til lampene.

Når nettet faller ut, endres ingenting for lampene. De har gått på batteriet hele tiden. Batteriet slutter bare å bli ladet.

## components

- **Strømnett**: 230 V vekselspenning.
- **Batteribackup**: et batteri på 24 V med lader. Den grønne lampen lyser mens den lader.
- **Inverter**: gjør batteriets likestrøm om til nettstrøm.
- **Lampe**: 60 W.

## circuit

Trykk på **Kjør**. Lampen lyser, og det gjør den grønne ladelampen også.

Velg strømnettet og fjern haken ved **Bryter på**, som ved et strømbrudd. Ladelampen slukner, men lampen fortsetter å lyse.

## maths

Lampen bruker {{ lamp.wattage : W }}. Inverteren har 90 % virkningsgrad og bruker 10 W selv, så batteriet gir:

$$ P_battery = (P_lamp + 10) / 0.9 = {{ (lamp.wattage + 10) / 0.9 : W }} $$

Et batteri på 24 V og 100 Ah lagrer 2,4 kWh, så det kan holde denne lampen tent i mange timer.

## deeper:ups

En UPS (avbruddsfri strømforsyning) til en datamaskin virker slik. En "online" UPS forsyner alltid lasten gjennom inverteren, så det blir ikke noe avbrudd i det hele tatt når nettet faller ut. En billigere "standby" UPS forsyner lasten fra nettet og kobler over til inverteren på noen få millisekunder når nettet faller ut.
