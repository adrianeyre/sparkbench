## title

En PTC skærer strømmen ned

## summary

En PTC-termistor gør det modsatte af en NTC: den får større modstand, når den bliver varm. Brug den til at beskytte en LED.

## complete

Din beskyttelse virker. En kold PTC er kun 1 kΩ, så LED'en tager omkring 5 mA. Når PTC'en varmes op til 100 °C, stiger dens modstand til over 5 kΩ, og strømmen falder til omkring 1 mA. Sådan beskytter en PTC et kredsløb: mere varme giver mindre strøm, så den køler ned igen.

## step:add-ptc

Tilføj en **PTC-termistor**. Det ene ben går ved den røde ledning og det andet ved 470 Ω modstanden. Tryk på **Kør**. Den er kold, så LED'en lyser.

## step:heat-it

Vælg PTC'en og hæv **Temperatur** til 100 °C. Dens modstand stiger, så LED-strømmen falder under 2 mA.

## tip:heat-it

Vælg PTC-termistoren, og skub så **Temperatur** op, mens Kredsløbet kører.

## hint:needs-ptc

Træk en **PTC-termistor** fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:ptc-not-in-loop

PTC'en, modstanden og LED'en skal danne én sløjfe fra den røde ledning til den sorte ledning.

## hint:led-glow

LED-strømmen er ikke rigtig endnu.

## hint:led-dim

LED'en er svag eller mørk. Tjek, at PTC'en sidder i sløjfen og ikke er en Ledning.

## hint:led-weak

LED-strømmen er ikke lav nok endnu.

## hint:ptc-still-cool

Strømmen er stadig høj. Vælg PTC'en og hæv **Temperatur** til 100 °C.

## deeper:ptc-fuse

Mange PTC-dele er selvnulstillende sikringer. For meget strøm varmer dem op, deres modstand springer op, og strømmen falder til en tynd stråle. Når fejlen forsvinder, og delen køler ned, virker den igen. Den simulerede PTC her stiger fra 1 kΩ ved 25 °C til omkring 5 kΩ ved 100 °C.
