## title

Vælg en lyssensor

## summary

En LDR lader mere strøm igennem, jo kraftigere lyset er. Brug en vilkårlig LDR til at få en LED til at lyse i dagslys.

## complete

Din LDR virker som en lyskontakt. I mørke har den en meget høj modstand, så der næsten ingen strøm når frem til LED'en. I stærkt lys falder modstanden til nogle få hundrede ohm, og LED'en lyser. En GL5516 og en GL5539 gør det samme arbejde, men GL5539 starter ved en højere modstand.

## step:add-ldr

Sæt en **LDR** i. En hvilken som helst duer: **Lyssensor (LDR)**, **LDR (GL5516)** eller **LDR (GL5539)**. Det ene ben sidder ved den røde ledning og det andet ved modstanden på 330 Ω. Tryk på **Kør**, vælg derefter LDR'en og sæt dens **Lysniveau** til 1 lx, som om det var nat. LED'en forbliver mørk.

## step:shine-light

Nu er det dag. Vælg LDR'en og hæv dens **Lysniveau** til 1000 lx. LED'en lyser.

## tip:shine-light

Vælg LDR'en, og træk derefter **Lysniveau** op, mens kredsløbet kører.

## hint:needs-ldr

Træk en **LDR** fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:ldr-not-in-loop

LDR'en, modstanden og LED'en skal danne ét kredsløb fra den røde ledning til den sorte ledning. Sæt det ene LDR-ben ved den røde ledning og det andet ved modstanden.

## hint:led-dark

LED'en lyser, men den skal være mørk. Vælg LDR'en og sæt **Lysniveau** til 1 lx.

## hint:too-bright

LED'en lyser, men den skal være mørk. Vælg LDR'en og sæt **Lysniveau** til 1 lx.

## hint:led-lit

LED-strømmen er ikke rigtig endnu.

## hint:still-dark

LED'en er stadig mørk. Vælg LDR'en og hæv **Lysniveau**, mens kredsløbet kører.

## deeper:ldr-curve

En LDR er et stykke materiale, hvis modstand falder, når mere lys frigør flere ladningsbærere. Faldet er stejlt: ti gange mere lys sænker modstanden til cirka en tredjedel eller en fjerdedel. En GL5516 er ca. 7 kΩ ved 10 lx. En GL5539 er ca. 50 kΩ ved 10 lx, så den skal have mere lys, før LED'en lyser.
