<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Een **XIAO-achtig board** is een board van 3,3 V zo groot als een duim, gebouwd rond de SAMD21, een ARM-chip. Het heeft 11 pinnen, D0 tot D10, langs twee randen, met halve gaatjes zodat het ook plat op een ander board gesoldeerd kan worden.

Pin A0 (D0) is een **DAC**: analogWrite erop geeft een echte spanning van 0 tot 3,3 V. Alle andere pinnen kunnen analoge spanningen lezen, en de meeste kunnen PWM.

Het draait C of MicroPython, waarin de pinnen A0_D0 tot A10_D10 heten. Zijn gele gebruikersled brandt als zijn pin LOW is. Zijn pinnen kunnen alleen 3,3 V aan.
