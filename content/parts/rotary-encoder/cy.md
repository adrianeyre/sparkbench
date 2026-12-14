<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Bwlyn sy'n troi rownd a rownd heb stop terfynol yw **amgodiwr cylchdro**. Mae'n clicio wrth iddo droi. Mae pob clic yn un **dalfa**.

Y tu mewn mae dau gyswllt switsh. Wrth i chi droi un clic, mae'r Pinnau CLK a DT yn mynd yn ISEL ac yn ôl i UCHEL, un ychydig o flaen y llall. Mae pa un sy'n newid gyntaf yn dweud wrth y Rhaglen pa ffordd y gwnaethoch droi. Gelwir hyn yn signal **cwadratur**. Mae gan y bwrdd dynnu i fyny 10 kΩ ar CLK a DT, felly gwifrwch + a GND hefyd.

Gwasgwch y bwlyn i lawr ac mae'r Pin SW yn cael ei uno â GND. Nid oes gan SW dynnu i fyny, felly defnyddiwch INPUT_PULLUP.

Ar y Mainc, llusgwch y bwlyn neu sgroliwch drosto yn ystod Rhediad i'w droi un clic ar y tro. Mae'r llyfrgell Encoder yn cyfrif pedwar cam ar gyfer pob clic.
