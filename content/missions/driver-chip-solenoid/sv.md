## title

Dra in en solenoid från ett chip

## summary

En ULN2803 rymmer åtta transistorbrytare och dioderna som skyddar dem. En ingång drar in en 12 V-solenoid.

## complete

Du höll ner knappen och solenoiden drogs in. ULN2803 är en matris av åtta Darlington-brytare. Var och en kan dra en stor last till −skenan. Dess COM-stift kopplar inbyggda dioder till +, så solenoidens spänningstopp när den stängs av fångas upp. Du behövde ingen extra diod.

## step:add-driver

Lägg till ett **ULN2803-drivarchip**. Sätt det över mittgapet. Dess stift 1 går vid 10 kΩ-motståndet. Dess stift 9 går vid den svarta kabeln. Dess COM-stift, stift 10, går vid den röda kabeln.

## step:add-solenoid

Lägg till en **solenoid**. En **12 V** passar för den här strömkällan. Det ena benet går vid den röda kabeln. Det andra går till chipets stift 18. Tryck på **Kör**, välj knappen och använd **Tryck och håll**: solenoiden dras in.

## hint:needs-driver

Dra en **ULN2803-drivare** från lådan **Delar**.

## hint:short-circuit

Plus- och minussidan är förbundna direkt. Ta bort Kabeln som förbinder dem.

## hint:input-not-on-resistor

Stift 1 måste dela kolumn med 10 kΩ-motståndet.

## hint:ground-not-low

Stift 9 måste dela kolumn med den svarta kabeln.

## hint:com-not-high

Stift 10 (COM) måste dela kolumn med den röda kabeln.

## hint:needs-solenoid

Dra en **solenoid** från lådan **Delar**.

## hint:solenoid-not-to-plus

Ett ben på solenoiden måste dela kolumn med den röda kabeln.

## hint:solenoid-not-on-chip

Solenoidens andra ben måste dela kolumn med chipets stift 18.

## hint:solenoid-current

Solenoiden får inte rätt ström än.

## hint:solenoid-off

Solenoiden står still. Välj knappen och använd **Tryck och håll**. Kontrollera att chipets stift 9 och stift 10 är anslutna.

## deeper:arrays-of-switches

ULN2003 rymmer sju av de här brytarna och ULN2803 rymmer åtta. Använd en till en stor last, eller alla till en rad med laster: reläer, lampor eller spolarna i en stegmotor. Varje utgång kan ta emot ungefär 500 mA.
