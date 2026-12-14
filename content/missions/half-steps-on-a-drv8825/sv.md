## title

Halva steg med en DRV8825

## summary

En DRV8825 kan ta mindre steg när du sätter dess M0-stift högt. Koppla den till 5 V och räkna varven.

## complete

M0 högt sätter DRV8825 i halvstegsläge: 400 steg ger ett varv. Motorn går jämnare, och programmet räknade varven i Seriemonitor. DRV8825 gör sin egen logikmatning av motorns 12 V, så den behöver ingen VDD-kabel.

## step:add-driver

Lägg till en **DRV8825-drivare**. Dess STEP- och DIR-stift går till kortets stift 3 och 4. Dess VMOT-stift går vid den röda kabeln och dess GND-stift vid den svarta kabeln. Dess fyra spolstift går till NEMA 17.

## step:join-m0

Lägg till en Kabel från drivarens **M0**-stift till kortets **5V**-stift. Tryck på **Kör**: Seriemonitor räknar varven, och motorn tar halva steg.

## hint:needs-driver

Dra en **DRV8825-drivare** från lådan **Delar**.

## hint:short-circuit

Plus- och minussidan är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:step-not-on-pin

Drivarens STEP måste dela kolumn med kortets stift 3.

## hint:dir-not-on-pin

Drivarens DIR måste dela kolumn med kortets stift 4.

## hint:vmot-not-to-plus

Drivarens VMOT måste dela kolumn med den röda kabeln.

## hint:gnd-not-to-minus

Drivarens GND måste dela kolumn med den svarta kabeln.

## hint:m0-not-high

Drivarens M0 måste vara förbunden med en Kabel till kortets 5V-stift.

## hint:motor-current

Motorn får inte rätt ström än.

## hint:motor-still

Ingen ström når motorn. Kontrollera att de fyra spolstiften når NEMA 17.

## hint:no-turns

Varvräknaren har inte nått 1 än. Låt den gå lite längre.

## deeper:m-pins

De tre stiften M0, M1 och M2 väljer stegstorlek. Alla låga är hela steg. M0 högt är halva steg. Fler stift höga ger kvarts, åttondels, sextondels och trettiotvåondels steg. Varje halvering ger dubbelt så många steg per varv.
