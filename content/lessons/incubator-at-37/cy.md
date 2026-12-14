## title

Deorydd ar 37 °C

## summary

Rhaid cadw wyau ar 37 °C iddyn nhw ddeor. Mae thermostat yn cadw elfen wresogi fach yn union yno.

## overview

Mae iâr yn eistedd ar ei hwyau i'w cadw tua 37 °C. Mae **deorydd** yn gwneud yr un peth gydag elfen wresogi a thermostat.

Mae'r elfen yn fach: dim ond 100 W. Ar ei phen ei hun, byddai'n cynhesu'r blwch i 60 °C, yn llawer rhy boeth. Mae'r thermostat yn ei diffodd ychydig uwchben 37 °C ac yn ei throi ymlaen eto ychydig oddi tano.

Mae bwlch switsio'r thermostat yn fach hefyd, 1 °C, felly mae'r wyau'n aros o fewn gradd i 37 °C.

## components

- **Prif gyflenwad**: 230 V cerrynt eiledol.
- **Thermostat**: wedi'i osod ar 37 °C, gyda bwlch switsio o 1 °C.
- **Elfen wresogi**: 100 W. Mae'n cynhesu'n gyflym, ac yna mae'r thermostat yn ei dal.

## circuit

Pwyswch **Rhedeg** a dewis yr elfen wresogi. Mae'n cynhesu i 37 °C ac yna'n aros yn agos.

Dewiswch y thermostat a gwylio'i gysylltau'n agor ac yn cau. Bob tro maen nhw'n agor, mae'r elfen yn oeri ychydig. Bob tro maen nhw'n cau, mae'n cynhesu eto.

Gwnewch **Bwlch switsio** y thermostat yn fwy. Mae'r tymheredd yn siglo mwy, ond mae'n clicio'n llai aml.

## maths

Mae'r thermostat yn cadw'r elfen rhwng:

$$ T_low = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

$$ T_high = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

Mae'r elfen yn {{ heater.power : W }}. Dim ond am ran o bob cylch mae ymlaen, felly mae'r pŵer cyfartalog yn is.

## deeper:duty-cycle

Enw'r rhan o'r amser mae'r elfen ymlaen yw'r gylchred waith. Tua 37 °C mae'n cynhesu tuag at 60 °C ond yn oeri tuag at 20 °C, felly mae ymlaen tua 17 rhan o 40: tua 40 % o'r amser. Mae'r pŵer cyfartalog wedyn tua 40 W. Mae deoryddion gwell yn defnyddio rheolydd cyfrannol sy'n addasu'r pŵer yn llyfn yn lle clicio ymlaen ac i ffwrdd.
