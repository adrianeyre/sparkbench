## title

Velg en lyssensor

## summary

En LDR slipper gjennom mer strøm jo sterkere lyset er. Bruk en hvilken som helst LDR til å få en LED til å lyse i dagslys.

## complete

LDR-en din fungerer som en lysbryter. I mørket har den veldig høy motstand, så nesten ingen strøm når fram til LED-en. I sterkt lys faller motstanden til noen få hundre ohm, og LED-en lyser. En GL5516 og en GL5539 gjør samme jobb, men GL5539 starter med høyere motstand.

## step:add-ldr

Sett inn en **LDR**. Hvilken som helst duger: **Lyssensor (LDR)**, **LDR (GL5516)** eller **LDR (GL5539)**. Det ene benet går ved den røde ledningen og det andre ved motstanden på 330 Ω. Trykk på **Kjør**, velg så LDR-en og sett **Lysnivå** til 1 lx, som om det var natt. LED-en forblir mørk.

## step:shine-light

Nå er det dag. Velg LDR-en og øk **Lysnivå** til 1000 lx. LED-en lyser.

## tip:shine-light

Velg LDR-en, og skyv så **Lysnivå** opp mens kretsen kjører.

## hint:needs-ldr

Dra en **LDR** fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:ldr-not-in-loop

LDR-en, motstanden og LED-en må danne én sløyfe fra den røde ledningen til den svarte ledningen. Sett det ene LDR-benet ved den røde ledningen og det andre ved motstanden.

## hint:led-dark

LED-en lyser, men den skal være mørk. Velg LDR-en og sett **Lysnivå** til 1 lx.

## hint:too-bright

LED-en lyser, men den skal være mørk. Velg LDR-en og sett **Lysnivå** til 1 lx.

## hint:led-lit

LED-strømmen er ikke riktig ennå.

## hint:still-dark

LED-en er fortsatt mørk. Velg LDR-en og øk **Lysnivå** mens kretsen kjører.

## deeper:ldr-curve

En LDR er et stykke materiale der motstanden synker når mer lys frigjør flere ladningsbærere. Fallet er bratt: ti ganger mer lys kutter motstanden til omtrent en tredel eller en fjerdedel. En GL5516 er omtrent 7 kΩ ved 10 lx. En GL5539 er omtrent 50 kΩ ved 10 lx, så den trenger mer lys før LED-en lyser.
