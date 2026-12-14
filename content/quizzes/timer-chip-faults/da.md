## title

Fejl på timerchips

## summary

Hver timerchip skulle få en LED til at blinke. Find fejlen i hvert kredsløb.

## question:icm7555-reset

LED'en blinker aldrig. Hvilken ledning går til den forkerte skinne?

## hint:icm7555-reset

Ben 4 (reset) skal holdes højt, for at timeren kan køre.

## explain:icm7555-reset

Ledningen fra ben 4 går til −-skinnen. En lav reset stopper ICM7555, og dens udgang forbliver lav.

## question:tlc555-no-power

LED'en blinker aldrig. Hvilken ledning sidder det forkerte sted?

## hint:tlc555-no-power

Ben 8 er chippens forsyning. Følg dens ledning.

## explain:tlc555-no-power

Ledningen til ben 8 er en kolonne ved siden af, så TLC555 har ingen strøm.

## question:lmc555-led-backwards

LMC555 kører, men LED'en lyser aldrig. Hvad er der galt?

## hint:lmc555-led-backwards

Tjek, hvilken vej LED'en vender.

## explain:lmc555-led-backwards

LED'en vender forkert, så den blokerer strømmen fra udgangen.

## question:icm7556-second-reset

Den grønne LED blinker, men den røde gør det aldrig. Hvilken ledning går til den forkerte skinne?

## hint:icm7556-second-reset

Hver timer har sit eget reset-ben: 4 og 10.

## explain:icm7556-second-reset

Ben 10 er forbundet til −, så ICM7556's anden timer holdes i reset. Den første timer kører stadig.

## question:icm7556-no-power

Ingen af LED'erne blinker. Hvilken ledning sidder det forkerte sted?

## hint:icm7556-no-power

Ben 14 er chippens forsyning.

## explain:icm7556-no-power

Ledningen til ben 14 er en kolonne ved siden af, så ingen af timerne har strøm.
