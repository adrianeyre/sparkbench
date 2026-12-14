<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **vippespandsregnmåler** måler nedbør. En tragt drypper regn ned i en lille vippe med en spand på hver side. Når den ene er fyldt med 0,2794 mm regn, vipper den, tømmes og fører den anden ind under tragten, og en magnet på den lukker et øjeblik en reedkontakt.

Den har to ledninger, A og B: kontaktens to ender. Forbind den ene til et ben på et board, sat som INPUT_PULLUP, og den anden til GND, og tæl hver kort LOW-puls, helst med et interrupt: nedbør i mm = vip × 0,2794.

Indstil **Nedbør** i mm/t under en kørsel; kraftig regn er 10 mm/t eller mere.
