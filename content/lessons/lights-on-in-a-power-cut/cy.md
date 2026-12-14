## title

Golau mewn toriad pŵer

## summary

Mae uned batri wrth gefn yn gwefru o'r prif gyflenwad. Pan fydd y prif gyflenwad yn methu, mae'r batri'n cadw'r golau ynghyn.

## overview

Mewn **toriad pŵer**, mae'r prif gyflenwad yn methu. Mae lampau, oergelloedd a llwybryddion i gyd yn stopio.

Mae **uned batri wrth gefn** yn datrys hyn. Tra bo pŵer, mae'n gwefru batri mawr. Mae'r batri'n bwydo **gwrthdröydd**, sy'n gwneud trydan prif gyflenwad i'r lampau.

Pan fydd y prif gyflenwad yn methu, does dim yn newid i'r lampau. Roedden nhw'n rhedeg o'r batri drwy'r amser. Mae'r batri'n peidio â chael ei wefru, dyna i gyd.

## components

- **Prif gyflenwad**: 230 V cerrynt eiledol.
- **Uned batri wrth gefn**: batri 24 V gyda gwefrydd. Mae ei golau gwyrdd ymlaen wrth wefru.
- **Gwrthdröydd**: yn troi cerrynt union y batri'n drydan prif gyflenwad.
- **Lamp**: 60 W.

## circuit

Pwyswch **Rhedeg**. Mae'r lamp yn tywynnu, ac felly hefyd y golau gwefru gwyrdd.

Dewiswch y prif gyflenwad a dad-diciwch **Switsh ymlaen**, fel mewn toriad pŵer. Mae'r golau gwefru'n diffodd, ond mae'r lamp yn dal i dywynnu.

## maths

Mae'r lamp yn defnyddio {{ lamp.wattage : W }}. Mae'r gwrthdröydd yn 90 % effeithlon ac mae'n defnyddio 10 W ei hun, felly mae'r batri'n rhoi:

$$ P_battery = (P_lamp + 10) / 0.9 = {{ (lamp.wattage + 10) / 0.9 : W }} $$

Mae batri 24 V, 100 Ah yn storio 2.4 kWh, felly gall gadw'r lamp hon ynghyn am oriau lawer.

## deeper:ups

Dyma sut mae UPS (cyflenwad pŵer di-dor) cyfrifiadur yn gweithio. Mae UPS "ar-lein" bob amser yn bwydo'i lwyth drwy'r gwrthdröydd, felly does dim bwlch o gwbl pan fydd y prif gyflenwad yn methu. Mae UPS "wrth law" rhatach yn bwydo'r llwyth o'r prif gyflenwad ac yn newid i'w wrthdröydd mewn ychydig filieiliadau pan fydd y prif gyflenwad yn methu.
