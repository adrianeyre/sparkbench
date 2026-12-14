<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Trawsnewidydd digidol-i-analog yw'r **MCP4725**. Mae bwrdd yn anfon rhif ato o 0 i 4095 dros I2C, ac mae **OUT** yn rhoi foltedd cyson o 0 V hyd at y cyflenwad mewn 4096 o gamau. Ar 5 V mae pob cam tua 1.2 mV.

Gall hefyd gadw'r rhif yn ei EEPROM ei hun. Yna mae'n cychwyn gyda'r foltedd hwnnw bob tro y caiff ei bweru, cyn i unrhyw fwrdd siarad ag ef. Mae cadw'n cymryd tua 25 ms.

Mae **A0** yn dewis rhwng dau gyfeiriad: 0x62 pan fydd yn isel (fel y mae'r modiwl yn ei adael) a 0x63 pan fydd yn UCHEL. Mae gan y modiwl ei wrthyddion tynnu i fyny ei hun ar SDA ac SCL. Mae'n rhedeg o 2.7 V i 5.5 V.

Fe'i defnyddir i wneud folteddau gosod cyson, tonffurfiau araf a signalau prawf ar gyfer cylchedau analog.
