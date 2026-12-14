## title

En PTC kutter strømmen

## summary

En PTC-termistor gjør det motsatte av en NTC: den får høyere motstand når den blir varm. Bruk den til å beskytte en LED.

## complete

Beskyttelsen din fungerer. En kald PTC er bare 1 kΩ, så LED-en tar omtrent 5 mA. Når PTC-en varmes opp til 100 °C, stiger motstanden til over 5 kΩ, og strømmen faller til omtrent 1 mA. Slik beskytter en PTC en krets: mer varme gir mindre strøm, så den kjøles ned igjen.

## step:add-ptc

Legg til en **PTC-termistor**. Det ene benet går ved den røde ledningen og det andre ved 470 Ω motstanden. Trykk på **Kjør**. Den er kald, så LED-en lyser.

## step:heat-it

Velg PTC-en og hev **Temperatur** til 100 °C. Motstanden stiger, så LED-strømmen faller under 2 mA.

## tip:heat-it

Velg PTC-termistoren, og skyv så **Temperatur** opp mens Kretsen kjører.

## hint:needs-ptc

Dra en **PTC-termistor** fra skuffen **Deler**.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:ptc-not-in-loop

PTC-en, motstanden og LED-en må lage én sløyfe fra den røde ledningen til den svarte ledningen.

## hint:led-glow

LED-strømmen er ikke riktig ennå.

## hint:led-dim

LED-en er svak eller mørk. Sjekk at PTC-en sitter i sløyfen og ikke er en Ledning.

## hint:led-weak

LED-strømmen er ikke lav nok ennå.

## hint:ptc-still-cool

Strømmen er fortsatt høy. Velg PTC-en og hev **Temperatur** til 100 °C.

## deeper:ptc-fuse

Mange PTC-deler er selvtilbakestillende sikringer. For mye strøm varmer dem opp, motstanden hopper opp, og strømmen faller til en tynn stråle. Når feilen forsvinner og delen kjøles ned, fungerer den igjen. Den simulerte PTC-en her stiger fra 1 kΩ ved 25 °C til omtrent 5 kΩ ved 100 °C.
