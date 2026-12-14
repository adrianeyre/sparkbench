<!-- Template. Words only: the Circuit is in rdm6300-tag-reader.json. -->

## title

RDM6300 125 kHz tag reader

## summary

A board reads 125 kHz EM4100 tags with an RDM6300 module: the module sends each tag’s ID as text over its TX at 9600 baud, again and again while the tag stays near, and the rdm6300 library gives it once.

## run

Press **Run** and open the **Serial monitor**. Select the reader and set **Tag held to the reader** to a card: its ID prints once, and the LED stays lit while it is near.
