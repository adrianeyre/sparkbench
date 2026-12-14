## title

Darllen mesurydd golau

## summary

Mae mesurydd golau BH1750 yn dweud wrth fwrdd pa mor llachar yw hi, mewn lux, dros ddwy wifren. Gwna olau nos gydag ef.

## complete

Mae dy fesurydd golau yn gweithio. Mae'r BH1750 yn mesur y golau ac yn anfon rhif i'r bwrdd dros I2C, gan ddefnyddio'r pinnau SDA ac SCL. Mae'r bwrdd yn argraffu'r lux. Pan fydd y golau'n disgyn o dan 50 lx, mae Rhaglen y bwrdd yn goleuo'r LED, fel golau nos.

## step:add-meter

Ychwanega fesurydd golau **BH1750**. Mae ei bin VCC yn mynd i bin **5V** y bwrdd a'i bin GND wrth y wifren ddu. Mae ei SDA yn mynd i **A4** y bwrdd a'i SCL i **A5**. Mae'r bwrdd eisoes yn rhedeg ei Raglen.

## step:read-light

Gwasga **Rhedeg**. Mae'r bwrdd yn argraffu lefel y golau. Yna dewisa'r mesurydd a gostwng y **Lefel golau** i 20 lx. Mae'r LED yn dod ymlaen.

## tip:read-light

Gwasga **Rhedeg**, yna dewisa'r mesurydd a llusga'r **Lefel golau** i lawr.

## hint:needs-meter

Llusga **BH1750** o'r drôr **Rhannau**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:vcc-not-to-5v

Mae'n rhaid i VCC y mesurydd rannu colofn â phin **5V** y bwrdd.

## hint:gnd-not-to-minus

Mae'n rhaid i GND y mesurydd rannu colofn â'r wifren ddu.

## hint:sda-not-on-a4

Mae'n rhaid i SDA y mesurydd rannu colofn â phin **A4** y bwrdd.

## hint:scl-not-on-a5

Mae'n rhaid i SCL y mesurydd rannu colofn â phin **A5** y bwrdd.

## hint:no-reading

Dydy'r bwrdd wedi argraffu dim darlleniad golau. Gwasga **Rhedeg** a gwna'n siŵr o'r pedair gwifren o'r mesurydd.

## hint:led-lit

Dydy cerrynt y LED ddim yn iawn eto.

## hint:light-still-bright

Mae'r LED yn dywyll. Dewisa'r mesurydd a gostwng y **Lefel golau** o dan 50 lx tra bydd y Cylched yn rhedeg.

## deeper:lux-scale

Mae lux yn mesur faint o olau sy'n glanio ar arwyneb. Mae ystafell dywyll tua 1 lx, ystafell fyw tua 100 lx, swyddfa tua 500 lx a haul llachar dros 50 000 lx. Dim ond gwrthiant sy'n newid y mae LDR yn ei roi, ond mae'r BH1750 yn rhoi rhif mewn unedau go iawn, wedi'i drefnu yn y sglodyn.
