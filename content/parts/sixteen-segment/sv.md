<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

En **16-segmentsdisplay** visar ett tecken med sexton stavformade lysdioder och en punkt. Förutom konturen av en 7-segmentssiffra (med de övre, nedre och mittersta stavarna delade i två) har den sex inre streck: tre som går uppåt från mitten och tre som går nedåt.

Med dem kan den rita bokstäver och inte bara siffror, som bokstäverna på en gammaldags skylt.

På den här versionen med gemensam katod är alla lysdiodernas katoder kopplade till COM-stiftet. Koppla COM till 0 V och driv varje segmentstift högt genom ett eget motstånd. Flera av dessa kan multiplexas, ett tecken i taget, som en 4-siffrig display.

Den används för att visa bokstäver och korta ord.
