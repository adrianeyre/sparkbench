<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

L'**OV7670** è un piccolo modulo fotocamera: un sensore d'immagine 640 × 480 dietro una lente in un supporto filettato. Una scheda lo configura scrivendo nei suoi registri via SCCB (I2C all'indirizzo 0x21, su SIOC e SIOD), gli dà un clock su XCLK, e legge ogni fotogramma un byte alla volta da D0–D7, con i tempi dati da PCLK, HREF e VSYNC.

Il suo connettore 2 × 9 ha 3V3, GND, SIOC, SIOD, VSYNC, HREF, PCLK, XCLK, D7–D0, RESET e PWDN. SIOC e SIOD hanno bisogno di resistenze di pull-up da 4,7 kΩ verso 3,3 V, che il modulo non ha. Funziona solo a 3,3 V: 5 V lo danneggiano. RESET è tenuto alto e PWDN basso sulla scheda.

Scegli l'**Immagine davanti alla fotocamera** durante un'esecuzione; un Programma che legge un fotogramma vede quell'immagine.
