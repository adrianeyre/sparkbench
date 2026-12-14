<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

The **MH-Z19** measures carbon dioxide (CO₂) with infrared light (NDIR): CO₂ absorbs one colour of infrared, so the less of that light that crosses its gold-coloured chamber, the more CO₂ there is. It reads 400 to 5000 ppm. Fresh outdoor air is about 420 ppm; a stuffy classroom can pass 1500.

It answers 9-byte commands over serial at 9600 baud (3.3 V levels, so it works with 5 V and 3.3 V boards) and also gives the level on PWM: high for 2 ms plus 1 ms for every 5 ppm of each 1004 ms cycle, read with pulseIn. It needs 5 V and preheats for about a minute, reading 400 ppm until then. Holding HD low for 7 seconds sets the present level as 400 ppm.

It suits CO₂ meters that tell a room when to open a window.
