## title

Mesura LED gydag INA219

## summary

Mae INA219 yn eistedd ym llwybr y cyflenwad ac yn adrodd y foltedd, y cerrynt a'r pŵer i fwrdd. Mesura LED gydag ef.

## complete

Mae dy fesurydd pŵer yn gweithio. Mae holl gerrynt y LED yn llifo trwy wrthydd siyntio bach y tu mewn i'r INA219. Mae'r sglodyn yn mesur y foltedd bach ar ei draws ac yn cyfrifo'r cerrynt. Mae'n dweud y foltiau, y miliamperau a'r miliwatiau wrth y bwrdd dros I2C.

## step:add-meter

Ychwanega **synhwyrydd cerrynt a foltedd INA219**. Mae ei VCC yn mynd i Bin **5V** y bwrdd a'i GND wrth y wifren ddu. Mae ei SDA yn mynd i **A4** a'i SCL i **A5**. Mae ei VIN+ yn mynd wrth y wifren goch a'i VIN− i'r gwrthydd, fel bod cerrynt y LED yn llifo trwyddo.

## step:read-power

Gwasga **Rhedeg** ac agor y **Monitor Serial**. Mae'r bwrdd yn argraffu'r foltiau, y miliamperau a'r miliwatiau. Mae'r LED yn cymryd tua 20 mA.

## tip:read-power

Gwasga **Rhedeg** ac agor y **Monitor Serial**.

## hint:needs-meter

Llusga **synhwyrydd cerrynt a foltedd INA219** o'r drôr **Rhannau**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:vcc-not-to-5v

Rhaid i VCC y mesurydd rannu colofn â Phin **5V** y bwrdd.

## hint:gnd-not-to-minus

Rhaid i GND y mesurydd rannu colofn â'r wifren ddu.

## hint:sda-not-on-a4

Rhaid i SDA y mesurydd rannu colofn â Phin **A4** y bwrdd.

## hint:scl-not-on-a5

Rhaid i SCL y mesurydd rannu colofn â Phin **A5** y bwrdd.

## hint:vinp-not-to-plus

Rhaid i VIN+ y mesurydd rannu colofn â'r wifren goch.

## hint:vinm-not-to-load

Rhaid i VIN− y mesurydd rannu colofn â'r gwrthydd 330 Ω.

## hint:no-reading

Nid yw'r bwrdd wedi argraffu darlleniad. Gwasga **Rhedeg** a gwirio gwifrau'r mesurydd.

## hint:led-lit

Nid yw cerrynt y LED yn iawn eto.

## hint:led-not-fed

Does dim cerrynt yn cyrraedd y LED. Rhaid i'r mesurydd eistedd rhwng y wifren goch a'r gwrthydd.

## deeper:shunt-resistor

Mae gan yr INA219 wrthydd siyntio 0.1 Ω. Mae 20 mA trwy 0.1 Ω yn gollwng dim ond 2 mV. Mae chwyddydd y sglodyn yn ddigon sensitif i ddarllen hynny, ac mae'n anfon yr ateb fel rhif dros I2C. Gan fod y mesurydd yn eistedd ym llwybr y cyflenwad, rhaid iddo gario holl gerrynt y llwyth.
