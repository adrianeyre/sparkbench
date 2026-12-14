## title

Räkna varven på en motor

## summary

En TB6612FNG driver en liten N20-växelmotor. Dess pulsgivare skickar pulser, så kortet kan räkna varv och avgöra farten.

## complete

N20:n snurrar och kortet räknar pulsgivarens pulser. Tre pulser blir ett varv på motorn, och 300 blir ett varv på axeln, på grund av växellådan på 100 till 1. Kortet gör om räkningen till varv per minut. Att räkna varv är hur en robot vet hur långt den har kört.

## step:add-driver

Lägg till en **TB6612FNG-drivare**. Dess pins AIN1, AIN2, PWMA och STBY går till kortets pin 7, 8, 5 och 9. Dess VM-pin går vid den röda kabeln, dess VCC till kortets 5V och dess GND-pins vid den svarta kabeln.

## step:add-motor

Lägg till en **N20-växelmotor med pulsgivare**. Dess två motorpins går till drivarens AO1 och AO2. Dess pulsgivarpin C1 går till kortets pin 2. Dess GND går vid den svarta kabeln och pulsgivarens ström vid kortets 5V. Tryck på **Kör**: motorn snurrar och Seriemonitor visar dess varv per minut.

## hint:needs-driver

Dra en **TB6612FNG-drivare** från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:ain1-not-on-pin

Drivarens AIN1 måste dela kolumn med kortets pin 7.

## hint:pwma-not-on-pin

Drivarens PWMA måste dela kolumn med kortets pin 5.

## hint:stby-not-on-pin

Drivarens STBY måste dela kolumn med kortets pin 9.

## hint:vm-not-to-plus

Drivarens VM måste dela kolumn med den röda kabeln.

## hint:gnd-not-to-minus

Drivarens GND måste dela kolumn med den svarta kabeln.

## hint:needs-motor

Dra en **N20-växelmotor med pulsgivare** från lådan **Delar**.

## hint:motor-not-on-ao1

Motorns M1 måste dela kolumn med drivarens AO1.

## hint:encoder-not-on-pin

Pulsgivarens C1 måste dela kolumn med kortets pin 2.

## hint:motor-current

Motorn får inte rätt ström än.

## hint:motor-still

Motorn snurrar inte. Kontrollera att STBY är kopplad: drivaren sover tills STBY går hög.

## deeper:standby-pin

TB6612FNG har en standby-pin. Hålls den låg stänger den av båda motorerna för att spara ström. Programmet höjer STBY för att väcka drivaren, så en saknad STBY-kabel stoppar motorn.

## deeper:why-an-encoder

En motor utan pulsgivare går, men ingen vet hur långt den har snurrat. Pulsgivaren ger en puls för varje del av ett varv. Räkna pulserna så vet du varven. Två pulsgivarkanaler talar också om åt vilket håll den snurrade.
