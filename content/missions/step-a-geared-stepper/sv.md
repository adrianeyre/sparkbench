## title

Stega en stegmotor med växel

## summary

En liten 28BYJ-48-stegmotor behöver mer ström än ett stift på kortet ger. Ett ULN2003-drivarkort stegar den åt dig.

## complete

Din stegmotor snurrar ett helt varv och sedan ett halvt varv tillbaka. Kortet skickar fyra stift i ett mönster. ULN2003-drivaren förstärker vart och ett, så att motorns spolar får tillräckligt med ström. De fyra lysdioderna på drivaren tänds i tur och ordning medan motorn stegar. Växlar inuti motorn gör om 2048 steg till ett varv på axeln.

## step:add-driver

Lägg till ett **ULN2003-drivarkort**. Dess stift IN1 till IN4 går till kortets stift 8, 9, 10 och 11. Dess VCC-stift går vid den röda kabeln och dess GND-stift vid den svarta kabeln.

## step:add-motor

Lägg till en **28BYJ-48-stegmotor**. Dess fyra spolkablar går till drivarens fyra utgångsstift: blå, rosa, gul och orange. Dess röda kabel går till +-skenan. Tryck på **Kör**: motorn snurrar ett varv och sedan ett halvt varv tillbaka.

## hint:needs-driver

Dra ett **ULN2003-drivarkort** från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:in1-not-on-pin

Drivarens IN1 måste dela kolumn med kortets stift 8.

## hint:in4-not-on-pin

Drivarens IN4 måste dela kolumn med kortets stift 11.

## hint:vcc-not-to-plus

Drivarens VCC måste dela kolumn med den röda kabeln.

## hint:gnd-not-to-minus

Drivarens GND måste dela kolumn med den svarta kabeln.

## hint:needs-motor

Dra en **28BYJ-48-stegmotor** från lådan **Delar**.

## hint:red-not-to-plus

Motorns röda kabel måste kopplas till +-skenan.

## hint:blue-not-on-driver

Motorns blå kabel måste dela kolumn med drivarens OUT4.

## hint:orange-not-on-driver

Motorns orange kabel måste dela kolumn med drivarens OUT1.

## hint:program-silent

Tryck på **Kör** och vänta en stund tills kortet startar sitt program.

## deeper:why-a-driver

Varje spole i den här motorn tar ungefär 100 mA. Ett stift på kortet ger ungefär 20 mA, så det klarar inte jobbet ensamt. ULN2003 innehåller sju Darlington-transistorbrytare. Var och en låter en liten stiftström slå på en stor spolström. De små lysdioderna på kortet visar vilka spolar som är på.

## deeper:gearing

Stegmotorn behöver 32 steg för att snurra ett varv. En växellåda inuti saktar ner det 64 gånger. Så axeln behöver 2048 steg för ett varv. Den snurrar långsamt, men med bra kraft.
