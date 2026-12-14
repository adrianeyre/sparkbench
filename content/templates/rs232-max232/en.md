<!-- Template. Words only: the Circuit is in rs232-max232.json. -->

## title

RS-232 with a MAX232

## summary

A MAX232 turns a board’s 5 V serial into ±8 V RS-232 and back again, with four capacitors for its charge pump. A CH340 shows what arrives.

## run

Press **Run** and open the Serial monitor on the CH340: the message comes through. Select the MAX232 and look at T1OUT: about −8 V at rest, swinging to +8 V for each 0 bit.
