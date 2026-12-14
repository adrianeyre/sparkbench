<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Deze **ledmatrix** heeft 64 rode leds in een vierkant van 8 bij 8. Een MAX7219-chip op het printje laat ze branden, een rij tegelijk, sneller dan het oog kan zien.

Hij praat via SPI op DIN, CLK en CS. Zijn DOUT-pin geeft data door aan de volgende module, dus je kunt vier of meer op een rij koppelen. Gekoppelde modules kunnen een bericht van de ene naar de volgende laten scrollen.

Hij wordt gebruikt voor scrollende borden, pictogrammen en eenvoudige spellen.
