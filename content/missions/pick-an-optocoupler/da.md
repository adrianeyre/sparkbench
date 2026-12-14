## title

Vælg en optokobler

## summary

En optokobler sender et signal med lys, så der ingen ledning er mellem de to sider.

## complete

Knappen tændte en lille LED inde i chippen. Dens lys åbnede en transistor på den anden side, som tændte din LED. TLP521, LTV817, 4N25 og 4N35 gør alle dette. 4N25 og 4N35 har seks Pins, så tjek, hvor udgangs-Pins sidder.

## step:add-chip

En **trykknap** og en 1 kΩ-modstand er klar på indgangssiden. Tilføj en **optokobler**-chip over det midterste mellemrum, ved siden af dem. Enhver duer: en TLP521, en LTV817, en 4N25 eller en 4N35.

## step:add-led

Tilføj en 1 kΩ **modstand** og en grøn **LED** fra +-siden til chippens udgang. Tryk på **Kør** og hold knappen nede med **Tryk og hold**. LED'en lyser.

## hint:needs-chip

Træk optokobler-chippen fra skuffen **Dele** til det midterste mellemrum.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:needs-led

Træk en LED fra skuffen **Dele**.

## hint:led-off-when-pressed

LED'en er slukket. Hold knappen nede, og tjek, at LED'ens korte ben forbinder med chippens udgangs-Pin.

## deeper:isolation

De to sider af en optokobler er **isolerede**: kun lys krydser mellemrummet. Det forhindrer en støjende eller højspændt side i at skade en følsom en. 4N35 lader mere strøm igennem end 4N25 ved samme indgangsstrøm.
