<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Dit **oled-scherm** is het scherm van 0,96 inch, 128 bij 64, maar het praat via SPI in plaats van I2C. SPI is sneller, dus animaties lopen soepel.

Het heeft zeven pinnen. D0 is de klok (SCK) en D1 is de data-ingang (MOSI). CS kiest het scherm, DC zegt of een byte een commando of een beeld is, en RES start het opnieuw.

Het wordt gebruikt voor snelle grafieken en animaties.
