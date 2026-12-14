<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **TEA5767-module** is een **FM-radio** die een board via **I2C** afstemt, op adres **0x60**. Om af te stemmen schrijft het programma **5 bytes** met de frequentie (als PLL-getal) en instellingen zoals geluid uit en mono; er zijn geen registers om naar te wijzen. Door 5 bytes terug te lezen weet het of hij is afgestemd, wat het **signaalniveau** (0–15) is en of de zender in **stereo** is.

Hier hoort hij een paar nagebootste zenders in de FM-band, 87,5–108 MHz. Stem in de buurt van een zender af en het niveau springt omhoog; tussen de zenders is er alleen zwakke ruis. Een zoekactie vindt vanzelf de volgende zender.

Hij werkt op **3,3 V of 5 V**, met zijn koptelefoonversterker en antenne-aansluiting op het plaatje. Hij past bij tafelradio's en ontvangers met een scherm en knoppen om af te stemmen.
