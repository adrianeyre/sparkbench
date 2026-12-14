<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Trawsnewidydd analog-i-ddigidol (ADC) ag wyth mewnbwn yw'r **MCP3008**. Mae'n mesur y foltedd ar unrhyw un o'i sianeli, CH0 i CH7, fel rhif o 0 i 1023, lle 1023 yw'r foltedd ar ei bin VREF. Mae'n anfon y rhif hwnnw i fwrdd dros SPI. Gellir hefyd darllen dwy sianel fel pâr, i fesur y gwahaniaeth rhyngddyn nhw.

Sglodyn 16 pin ydyw â rhicyn ar ben pin 1. Mae'r wyth sianel yn rhedeg ar hyd un ochr. Ar hyd yr ochr arall mae ei bŵer (VDD a VREF, yna AGND a DGND) a'i bedwar pin SPI: CLK, DOUT, DIN a CS. Mae darlleniad yn dechrau pan fydd CS yn mynd yn LOW a did cychwyn yn cyrraedd ar DIN. Daw'r ateb yn ôl ar DOUT, un did bob cloc.

Mae'n rhoi wyth mewnbwn analog i fwrdd heb rai, fel y cyfrifiadur arddull Pi. Defnyddiwch ef ar gyfer nobiau, ffyn rheoli a synwyryddion golau neu dymheredd. Pwerwch ef ar 3.3 V ar gyfer bwrdd 3.3 V, fel nad yw DOUT byth yn mynd uwchlaw'r hyn y gall pinnau'r bwrdd ei gymryd.
