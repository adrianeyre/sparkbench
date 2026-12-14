<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TXS0108**-niveauskifteren forbinder to logikspændinger på otte linjer på én gang, i begge retninger, uden retningspin. A-siden kører på den laveste spænding, fra 1,2 til 3,6 V på VA; B-siden på den højeste, fra 1,65 til 5,5 V på VB. Et højt signal på A1 kommer ud som et højt signal ved VB's spænding på B1, og et 5 V højt signal på B1 kommer ud på A1 ved højst VA.

Den sidder på et lille print med to rækker: VA, A1 til A8 og OE i den ene, VB, B1 til B8 og GND i den anden. OE skal være høj (bind den til VA), for at kanalerne virker; er den lav, flyder begge sider. VA skal altid være den laveste forsyning.

Hver kanal sender signaler gennem en kontakt med svage pull-up-modstande, så den passer til logikindgange, for eksempel udgangen fra en 5 V-sensor ind i et 3,3 V-kort, men ikke til LED'er eller andre belastninger, der skal bruge strøm.
