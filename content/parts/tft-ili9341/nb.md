<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Denne **fargeberøringsskjermen** er 2,4 tommer, med 240 ganger 320 piksler. Skjermen snakker over SPI, som den mindre TFT-en.

På toppen er det et gjennomsiktig berøringspanel med sin egen brikke, XPT2046, på egne pinner: T_CLK, T_CS, T_DIN, T_DO og T_IRQ. Når du trykker, måler brikken hvor. T_IRQ går lav mens det trykkes. I Sparkbench klikker du på skjermen under en kjøring for å berøre den.

Den brukes til knapper, grafer og instrumentbord i farger.
