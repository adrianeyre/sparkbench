## title

Tæl en motors omdrejninger

## summary

En TB6612FNG kører en lille N20-gearmotor. Dens encoder sender pulser, så boardet kan tælle omdrejninger og fortælle farten.

## complete

N20'eren drejer, og boardet tæller dens encoderpulser. Tre pulser er én omdrejning af motoren, og 300 er én omdrejning af akslen på grund af gearkassen på 100 til 1. Boardet laver tallet om til rpm. At tælle omdrejninger er sådan, en robot ved, hvor langt den har kørt.

## step:add-driver

Tilføj en **TB6612FNG-driver**. Dens AIN1-, AIN2-, PWMA- og STBY-Pins går til boardets pin 7, 8, 5 og 9. Dens VM-Pin går ved den røde ledning, dens VCC til boardets 5V og dens GND-Pins ved den sorte ledning.

## step:add-motor

Tilføj en **N20-gearmotor med encoder**. Dens to motor-Pins går til driverens AO1 og AO2. Dens encoder-Pin C1 går til boardets pin 2. Dens GND går ved den sorte ledning og dens encoderforsyning ved boardets 5V. Tryk på **Kør**: motoren drejer, og Serial-monitor viser dens rpm.

## hint:needs-driver

Træk en **TB6612FNG-driver** fra skuffen **Dele**.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:ain1-not-on-pin

Driverens AIN1 skal dele kolonne med boardets pin 7.

## hint:pwma-not-on-pin

Driverens PWMA skal dele kolonne med boardets pin 5.

## hint:stby-not-on-pin

Driverens STBY skal dele kolonne med boardets pin 9.

## hint:vm-not-to-plus

Driverens VM skal dele kolonne med den røde ledning.

## hint:gnd-not-to-minus

Driverens GND skal dele kolonne med den sorte ledning.

## hint:needs-motor

Træk en **N20-gearmotor med encoder** fra skuffen **Dele**.

## hint:motor-not-on-ao1

Motorens M1 skal dele kolonne med driverens AO1.

## hint:encoder-not-on-pin

Encoderens C1 skal dele kolonne med boardets pin 2.

## hint:motor-current

Motoren får ikke den rigtige strøm endnu.

## hint:motor-still

Motoren drejer ikke. Tjek, at STBY er forbundet: driveren sover, indtil STBY går høj.

## deeper:standby-pin

TB6612FNG har en standby-Pin. Holdt lav slukker den begge motorer for at spare strøm. Programmet hæver STBY for at vække driveren, så en manglende STBY-ledning stopper motoren.

## deeper:why-an-encoder

En motor uden encoder kører, men ingen ved, hvor langt den drejede. Encoderen laver en puls for hver del af en omdrejning. Tæl pulserne, og du kender omdrejningerne. To encoderkanaler fortæller dig også, hvilken vej den drejede.
