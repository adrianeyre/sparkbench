<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **4-kanals relæmodul** har fire relæer, hver med sin egen indgang. Det lader et board tænde og slukke lamper, pumper og andre belastninger.

Forbind VCC til 5 V, GND til GND og IN1 til IN4 til ben på boardet. Indgangene er aktive lave: Sæt et ben LAV, så klikker dets relæ til. Dets røde LED lyser også.

Hvert relæ har tre skrueterminaler. COM er forbundet til NC, når relæet er slukket, og til NO, når det er tændt.

Indgangene går gennem optokoblere. Jumperen JD-VCC forbinder relæernes forsyning til VCC. Tag den af, og giv JD-VCC strøm fra sin egen 5 V for at holde relæerne adskilt fra boardet.
