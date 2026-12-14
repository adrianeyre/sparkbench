## title

Servon på ett drivarkort

## summary

En PCA9685 gör pulserna för upp till 16 servon från bara två I2C-kablar. Lägg till en och sedan ett kontinuerligt servo.

## complete

Kortet pratar bara med PCA9685 över två kablar. PCA9685 gör sedan servopulserna själv. Ett vanligt servo går till den vinkel som dess puls säger. Ett kontinuerligt servo använder samma puls som hastighet: 1,5 ms stoppar det, längre går åt ett håll, kortare går åt andra hållet.

## step:add-driver

Lägg till en **PCA9685-drivare**. Dess SDA- och SCL-stift går till kortets stift A4 och A5. Dess VCC går till kortets 5V och dess GND vid den svarta kabeln. Dess V+-stift går vid den röda kabeln: servona tar sin ström från V+. Dess PWM0-stift går till servots signalben.

## step:add-wheel

Lägg till ett **kontinuerligt servo**. Dess signalben går till drivarens **PWM1**-stift. Dess röda ben går vid den röda kabeln och dess mörka ben vid den svarta kabeln. Tryck på **Kör**: servot svänger, och hjulet snurrar, och stannar sedan.

## hint:needs-driver

Dra en **PCA9685-drivare** från lådan **Delar**.

## hint:short-circuit

Plus- och minussidan är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:sda-not-on-pin

Drivarens SDA måste dela kolumn med kortets stift A4.

## hint:scl-not-on-pin

Drivarens SCL måste dela kolumn med kortets stift A5.

## hint:vplus-not-to-plus

Drivarens V+ måste dela kolumn med den röda kabeln.

## hint:pwm0-not-on-servo

Drivarens PWM0 måste dela kolumn med servots signalben.

## hint:needs-wheel

Dra ett **kontinuerligt servo** från lådan **Delar**.

## hint:signal-not-on-pwm1

Hjulets signalben måste dela kolumn med drivarens PWM1.

## hint:wheel-not-to-plus

Hjulets strömben måste dela kolumn med den röda kabeln.

## hint:wheel-current

Det kontinuerliga servot drar inte rätt ström än.

## hint:wheel-still

Hjulet snurrar inte. Kontrollera dess tre ben: signal till PWM1, ström till rött, jord till svart.

## deeper:two-wires

I2C är ett sätt för chip att prata över två kablar, SDA för data och SCL för klockan. PCA9685 lyssnar på en adress, här 0x40. Kortet berättar vilken pulsbredd den ska göra på var och en av sina 16 kanaler. Det frigör kortets egna stift.

## deeper:continuous-servo

Inuti ett kontinuerligt servo är återkopplingen till dess position avskuren. Det kan inte hitta en vinkel. Så pulsen sätter hastigheten: 1,5 ms är stopp, 2 ms är full fart åt ett håll och 1 ms är full fart åt andra hållet.
