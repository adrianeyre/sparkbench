<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Datgodiwr MP3 ar sglodyn yw'r **VS1053**. Mae'n cymryd beitiau ffeil MP3 (neu WAV, Ogg neu MIDI), yn eu troi'n ôl yn gerddoriaeth ac yn eu chwarae ar ei soced clustffonau, felly dim ond pasio'r ffeil ymlaen y mae'n rhaid i'r bwrdd ei wneud. Mae gan y modiwl hwn hefyd slot **cerdyn microSD**, felly mae'r ffeiliau'n byw ar y cerdyn. Ar y Fainc mae'r cerdyn yn dal pedwar trac, track001.mp3 i track004.mp3: ding-dong, neges lafar, clychau San Steffan ac alaw.

Mae'n siarad â bwrdd dros SPI, â thri phin dewis sglodyn: **XCS** ar gyfer ei gofrestrau gorchymyn (sain, modd, statws), **XDCS** ar gyfer y data cerddoriaeth, ac **SDCS** ar gyfer y cerdyn. Mae **DREQ** yn mynd yn HIGH pan fydd yn barod am fwy o ddata, ac mae **XRST** LOW yn ei ailosod. Y pennawd yw VCC, GND, SCK, MISO, MOSI, XCS, XDCS, SDCS, DREQ ac XRST, ac mae'n rhedeg ar 3.3 i 5 V.

Mae'n addas ar gyfer chwaraewyr cerddoriaeth, clychau drws sy'n siarad ac effeithiau sain. Mae Rhaglen yn defnyddio'r llyfrgell **Adafruit_VS1053** mewn C neu'r gyrrwr **vs1053_syn** mewn MicroPython: ei gychwyn, gosod y sain, a chwarae ffeil yn ôl ei henw.
