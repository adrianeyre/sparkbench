<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX6675** läser av ett **K-typ termoelement**: två olika metaller som svetsats ihop i spetsen och som ger en liten spänning, cirka 41 µV per grad. Chippet förstärker den, korrigerar för temperaturen på sina egna anslutningar och gör om den till ett tal från **0 till 1023,75 °C** i kvarts grader.

Det skickar bara, över SPI: kortet drar **CS** lågt och klockar ut 16 bitar från **SO** med **SCK**. Bit 2 är satt när termoelementet är öppet, urkopplat eller trasigt, och biblioteket läser då NaN. En ny avläsning är klar var 0,22:e sekund.

Termoelement mäter där andra sensorer smälter: ugnar, keramikugnar, rökugnar, lödkolvar och 3D-skrivarmunstycken.
