## title

Svep en hobbyservo

## summary

En hobbyservo vrider sig till en vinkel. En liten MG90S eller en stor MG996R gör samma jobb från en signalkabel.

## complete

Servot svänger till 0° och sedan till 180°. Kortet skickar en puls var 20:e ms, och pulsbredden avgör vinkeln. Ett litet servo som MG90S och ett starkt som MG996R använder samma tre kablar. Det stora drar bara mer ström.

## step:add-servo

Lägg till ett **hobbyservo**. Ett **mikroservo MG90S** är en bra början; ett **servo med metalldrev MG996R** eller ett vanligt **servo** går också bra. Dess signalben går till kortets pin 9. Dess strömben går vid den röda kabeln och dess jordben vid den svarta kabeln.

## step:run-it

Tryck på **Kör**. Servot svänger från ände till ände, en gång per sekund. Markera det för att se hur mycket ström det drar.

## tip:run-it

Tryck på **Kör**. Servot svänger till 0°, väntar och svänger sedan till 180°.

## hint:needs-servo

Dra ett **hobbyservo**, till exempel mikroservot MG90S, från lådan **Delar**.

## hint:short-circuit

- och − är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:signal-not-on-pin

Servots signalben måste dela kolumn med kortets pin 9.

## hint:power-not-to-plus

Servots strömben måste dela kolumn med den röda kabeln.

## hint:ground-not-to-minus

Servots jordben måste dela kolumn med den svarta kabeln.

## hint:servo-current

Servot drar inte rätt ström än.

## hint:servo-still

Servot får ingen ström. Kontrollera dess tre ben.

## hint:program-silent

Tryck på **Kör** och vänta en stund tills Programmet når andra änden.

## deeper:pulse-width

Ett hobbyservo lyssnar efter en puls var 20:e ms. En puls på 0,6 ms betyder 0°, 1,5 ms betyder mitten och 2,4 ms betyder 180°. Inuti vrider sig en liten motor tills en sensor säger att den har nått den vinkeln.

## deeper:big-and-small

MG90S är ett litet servo med plast- eller metalldrev. MG996R är större och starkare. Ett stort servo kan dra över en ampere när det skjuter hårt, så ge det en egen strömkälla och inte kortets 5 V-pin.
