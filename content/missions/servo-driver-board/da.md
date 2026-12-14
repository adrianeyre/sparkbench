## title

Servoer på et driverboard

## summary

En PCA9685 laver pulserne til op til 16 servoer ud fra kun to I2C-ledninger. Tilføj en, og så en kontinuerlig servo.

## complete

Boardet taler kun med PCA9685 over to ledninger. PCA9685 laver så selv servopulserne. En almindelig servo går til den vinkel, dens puls siger. En kontinuerlig servo bruger den samme puls som en hastighed: 1,5 ms stopper den, længere går den ene vej, kortere går den anden vej.

## step:add-driver

Tilføj en **PCA9685-driver**. Dens SDA- og SCL-ben går til boardets ben A4 og A5. Dens VCC går til boardets 5V og dens GND ved den sorte ledning. Dens V+-ben går ved den røde ledning: servoerne henter deres strøm fra V+. Dens PWM0-ben går til servoens signalben.

## step:add-wheel

Tilføj en **kontinuerlig servo**. Dens signalben går til driverens **PWM1**-ben. Dens røde ben går ved den røde ledning og dens mørke ben ved den sorte ledning. Tryk på **Kør**: servoen svinger, og hjulet drejer, og stopper så.

## hint:needs-driver

Træk en **PCA9685-driver** fra skuffen **Dele**.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:sda-not-on-pin

Driverens SDA skal dele kolonne med boardets ben A4.

## hint:scl-not-on-pin

Driverens SCL skal dele kolonne med boardets ben A5.

## hint:vplus-not-to-plus

Driverens V+ skal dele kolonne med den røde ledning.

## hint:pwm0-not-on-servo

Driverens PWM0 skal dele kolonne med servoens signalben.

## hint:needs-wheel

Træk en **kontinuerlig servo** fra skuffen **Dele**.

## hint:signal-not-on-pwm1

Hjulets signalben skal dele kolonne med driverens PWM1.

## hint:wheel-not-to-plus

Hjulets strømben skal dele kolonne med den røde ledning.

## hint:wheel-current

Den kontinuerlige servo trækker ikke den rigtige strøm endnu.

## hint:wheel-still

Hjulet drejer ikke. Tjek dets tre ben: signal til PWM1, strøm til rød, stel til sort.

## deeper:two-wires

I2C er en måde, chips kan tale sammen på over to ledninger, SDA til data og SCL til uret. PCA9685 lytter på en adresse, her 0x40. Boardet fortæller den, hvilken pulsbredde den skal lave på hver af sine 16 kanaler. Det frigør boardets egne ben.

## deeper:continuous-servo

Inde i en kontinuerlig servo er tilbagekoblingen til dens position skåret over. Den kan ikke finde en vinkel. Så pulsen bestemmer hastigheden: 1,5 ms er stop, 2 ms er fuld fart den ene vej og 1 ms er fuld fart den anden vej.
