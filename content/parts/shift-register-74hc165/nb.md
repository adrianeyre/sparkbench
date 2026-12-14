<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC165** er et skiftregister som leser åtte innganger gjennom tre pinner på kortet. Trekker du SH/LD̄ lav, kopieres nivåene på A til H inn i brikken i samme øyeblikk. Med SH/LD̄ høy igjen flytter hver stigende kant på CLK hver bit ett steg mot QH, så kortet leser dem etter hverandre på én pinne.

Det er en 16-pinners brikke med 2 til 6 V forsyning. CLK INH må være lav for at klokken skal virke; Q̄H gir den samme biten invertert. SER fyller registeret fra den andre enden: koble den til QH på en andre 74HC165, så leser kortet seksten innganger på en gang.

Hver inngang trenger et bestemt nivå, så knapper kobles med en pull-up- eller pull-down-motstand. Den passer til knappepaneler, DIP-bryterinnstillinger og tastaturer. I C leser `shiftIn` en byte; i MicroPython klokker du den med `machine.Pin`.
