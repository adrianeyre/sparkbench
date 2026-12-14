<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Et **board i XIAO-stil** er et 3,3 V-board på størrelse med en tommelfinger, bygget omkring SAMD21, en ARM-chip. Det har 11 ben, D0 til D10, langs to kanter, med halve huller, så det også kan loddes fladt på et andet board.

Ben A0 (D0) er en **DAC**: analogWrite på det giver en ægte spænding fra 0 til 3,3 V. Alle andre ben kan læse analoge spændinger, og de fleste kan lave PWM.

Det kører C eller MicroPython, som kalder dets ben A0_D0 til A10_D10. Dets gule bruger-LED lyser, når dens ben er LOW. Dets ben tåler kun 3,3 V.
