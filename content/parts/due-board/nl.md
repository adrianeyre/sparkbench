<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **Due-achtig board** is een groot, snel board gebouwd rond de SAM3X8E, een 32-bits ARM-chip die op 84 MHz draait. Het heeft dezelfde pinindeling als het Mega-achtige board, maar het werkt op **3,3 V**: een signaal van 5 V op een pin maakt het kapot.

Het heeft 12 analoge ingangen, A0 tot A11, en twee **DAC**-pinnen, DAC0 en DAC1. Een DAC (digitaal-analoogomzetter) geeft een echte, vaste spanning, geen PWM-puls: analogWrite op een DAC-pin zet een niveau tussen ongeveer 0,55 V en 2,75 V.

Dankzij zijn eigen USB-poort kan het zich gedragen als toetsenbord of muis. Voed het via USB of met 7–12 V op VIN.
