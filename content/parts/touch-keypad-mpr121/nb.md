<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **berøringstastatur** har 12 flater, 0 til 11, som kjenner fingeren din uten bevegelige deler. En MPR121-lignende brikke måler hver flate. En finger nær en flate endrer hvor mye ladning den holder, og målingen faller.

Brikken snakker over **I2C** på adresse 0x5A, eller 0x5B til 0x5D hvis du endrer den. **IRQ**-pinnen går LOW når en berøring starter eller slutter. Den slippes når Programmet leser hvilke flater som er berørt.

Det går på 3,3 V. Å koble det til 5 V kan skade det.

På benken kan du berøre en flate under en kjøring for å holde den.
