<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae'r **MCP23017** yn ychwanegu un ar bymtheg o Binnau dros I2C, mewn dau borth o wyth: **GPA0**–**GPA7** a **GPB0**–**GPB7**. Gall pob Pin fod yn fewnbwn neu'n allbwn, a gall pob mewnbwn droi gwrthydd tynnu i fyny gwan ymlaen, felly nid oes angen dim arall ar fotwm i'r ddaear.

Mae allbynnau'n gyrru'r ddwy ffordd a gallant oleuo LED o'r naill ochr neu'r llall. Mae **INTA** ac **INTB** yn dweud wrth y bwrdd pan fydd mewnbwn yn newid, ac yn cofio pa Bin a newidiodd a sut roedd y porth yn edrych ar y foment honno.

Mae **A0**, **A1** ac **A2** yn gosod ei gyfeiriad o 0x20 i 0x27. Rhaid dal **RESET** yn UCHEL, neu mae'r sglodyn yn aros mewn ailosod ac yn ateb dim. Mae'n rhedeg o 1.8 V i 5.5 V.

Fe'i defnyddir ar gyfer paneli botymau mawr, rhesi o LEDau ac unrhyw beth sydd angen mwy o Binnau nag sydd gan fwrdd.
