## title

Servoer på et driverkort

## summary

En PCA9685 lager pulsene til opptil 16 servoer fra bare to I2C-ledninger. Legg til en, og deretter en kontinuerlig servo.

## complete

Kortet snakker bare med PCA9685 over to ledninger. PCA9685 lager så selv servopulsene. En vanlig servo går til den vinkelen pulsen sier. En kontinuerlig servo bruker den samme pulsen som en hastighet: 1,5 ms stopper den, lengre går én vei, kortere går den andre veien.

## step:add-driver

Legg til en **PCA9685-driver**. SDA- og SCL-pinnene går til pinne A4 og A5 på kortet. VCC går til 5V på kortet og GND ved den svarte ledningen. V+-pinnen går ved den røde ledningen: servoene henter strømmen fra V+. PWM0-pinnen går til signalbeinet på servoen.

## step:add-wheel

Legg til en **kontinuerlig servo**. Signalbeinet går til **PWM1**-pinnen på driveren. Det røde beinet går ved den røde ledningen og det mørke beinet ved den svarte ledningen. Trykk på **Kjør**: servoen svinger, og hjulet snurrer, og stopper så.

## hint:needs-driver

Dra en **PCA9685-driver** fra skuffen **Deler**.

## hint:short-circuit

Pluss- og minussiden er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:sda-not-on-pin

SDA på driveren må dele kolonne med pinne A4 på kortet.

## hint:scl-not-on-pin

SCL på driveren må dele kolonne med pinne A5 på kortet.

## hint:vplus-not-to-plus

V+ på driveren må dele kolonne med den røde ledningen.

## hint:pwm0-not-on-servo

PWM0 på driveren må dele kolonne med signalbeinet på servoen.

## hint:needs-wheel

Dra en **kontinuerlig servo** fra skuffen **Deler**.

## hint:signal-not-on-pwm1

Signalbeinet på hjulet må dele kolonne med PWM1 på driveren.

## hint:wheel-not-to-plus

Strømbeinet på hjulet må dele kolonne med den røde ledningen.

## hint:wheel-current

Den kontinuerlige servoen trekker ikke riktig strøm ennå.

## hint:wheel-still

Hjulet snurrer ikke. Sjekk de tre beina: signal til PWM1, strøm til rød, jord til svart.

## deeper:two-wires

I2C er en måte for brikker å snakke sammen på over to ledninger, SDA for data og SCL for klokken. PCA9685 lytter på en adresse, her 0x40. Kortet forteller den hvilken pulsbredde den skal lage på hver av de 16 kanalene. Dette frigjør pinnene på selve kortet.

## deeper:continuous-servo

Inni en kontinuerlig servo er tilbakekoblingen til posisjonen kuttet. Den kan ikke finne en vinkel. Så pulsen bestemmer hastigheten: 1,5 ms er stopp, 2 ms er full fart én vei og 1 ms er full fart den andre veien.
