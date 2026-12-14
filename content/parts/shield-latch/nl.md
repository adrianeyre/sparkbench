<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **74HC595** is een schuifregister met een latch: een chip met 16 pinnen die van drie pinnen acht uitgangen maakt. Je stuurt hem een byte, bit voor bit. Elke stijgende flank op de klokpin (SRCLK) schuift de datapin (SER) naar binnen, en een stijgende flank op de latchpin (RCLK) kopieert alle acht bits tegelijk naar de uitgangen QA tot QH.

Output enable (OE) moet laag zijn om de uitgangen te laten werken. QH' geeft bits door aan een tweede 595, zodat je ze kunt koppelen.

Op het motorshield bewaart hij de acht richtingsbits voor de vier motoren, gezet door de `AFMotor`-bibliotheek op de pinnen 8, 4 en 12.
