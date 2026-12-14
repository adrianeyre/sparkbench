## title

Vælg en Schmitt-NAND

## summary

En Schmitt-NAND-blinker, der kun kører, mens dens kontakt er tændt.

## complete

Kontakten er portens enable. Når den er tændt, virker NAND-porten som en inverter, og blinkeren kører. Når den er slukket, forbliver udgangen høj, og LED'en forbliver mørk. Både 74HC132 og CD4093 virker på denne måde.

## step:add-chip

En **vippekontakt** og dens modstand på 10 kΩ er klar. Sæt en **Schmitt NAND-port**-chip på tværs af midterkløften ved kontakten. Begge dele duer: en 74HC132 eller en CD4093.

## step:add-timing

Sæt en **modstand** på 47 kΩ fra portens udgang til dens anden indgang. Sæt en **kondensator** på 10 µF fra den indgang til −-siden, med +-benet på indgangen. Sæt en blå **LED** og en **modstand** på 330 Ω fra +-siden til udgangen. Vælg kontakten og sæt flueben ved **Kontakt tændt**. Tryk på **Kør**.

## hint:needs-gate

Træk Schmitt-NAND-chippen fra skuffen **Dele** til midterkløften.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:needs-resistor

Træk modstandene fra skuffen **Dele**.

## hint:needs-capacitor

Træk en kondensator fra skuffen **Dele**.

## hint:needs-led

Træk en LED fra skuffen **Dele**.

## hint:keep-running

Lad den køre et par sekunder, så du kan se den blinke.

## hint:never-on

LED'en er ikke tændt. Er der sat flueben ved **Kontakt tændt**, og vender LED'en den rigtige vej?

## hint:never-off

LED'en forbliver tændt. Tjek, at modstanden og kondensatoren er sat til 47 kΩ og 10 µF.

## deeper:enable

En NAND-port med den ene indgang holdt høj virker som en NOT-port. Med den indgang lav sidder udgangen fast på høj. Så den anden indgang er et **enable**: det lader uret køre eller stopper det.
