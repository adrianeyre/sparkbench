## title

Mesur golau UV

## summary

Mae VEML6070 yn mesur golau uwchfioled, y math sy'n llosgi croen. Mae bwrdd yn ei ddarllen dros I2C.

## complete

Mae dy fesurydd UV yn gweithio. Mae'r VEML6070 yn anfon rhif i'r bwrdd dros I2C. Po fwyaf y mynegai UV, y mwyaf yw'r rhif. Nid oes gan y modiwl wrthyddion tynnu i fyny ei hun, felly mae dau wrthydd 4.7 kΩ yn dal SDA ac SCL yn uchel.

## step:add-uv

Ychwanega **Synhwyrydd UV (VEML6070)**. Mae ei VIN yn mynd i bin **5V** y bwrdd a'i GND wrth y wifren ddu. Mae ei SDA yn mynd i **A4** a'i SCL i **A5**, wrth y ddau wrthydd 4.7 kΩ.

## step:read-uv

Gwasga **Rhedeg** ac agor y **Monitor Serial**. Mae'r bwrdd yn argraffu lefel y golau UV. Yna dewisa'r synhwyrydd a chodi'r **Mynegai UV** i 11. Mae'r lefel yn dringo.

## tip:read-uv

Gwasga **Rhedeg**, yna dewisa'r synhwyrydd a chodi'r **Mynegai UV**.

## hint:needs-uv

Llusga **Synhwyrydd UV (VEML6070)** o'r drôr **Rhannau**.

## hint:short-circuit

Mae'r ochrau + a − wedi'u huno'n uniongyrchol. Tynna'r wifren sy'n eu huno.

## hint:vin-not-to-5v

Mae'n rhaid i VIN y synhwyrydd rannu colofn â phin **5V** y bwrdd.

## hint:gnd-not-to-minus

Mae'n rhaid i GND y synhwyrydd rannu colofn â'r wifren ddu.

## hint:sda-not-on-a4

Mae'n rhaid i SDA y synhwyrydd rannu colofn â phin **A4** y bwrdd.

## hint:scl-not-on-a5

Mae'n rhaid i SCL y synhwyrydd rannu colofn â phin **A5** y bwrdd.

## hint:no-reading

Nid yw'r bwrdd wedi argraffu darlleniad UV. Gwasga **Rhedeg** a gwiria'r gwifrau o'r synhwyrydd.

## hint:uv-not-raised

Nid yw'r lefel wedi dringo. Dewisa'r synhwyrydd a chodi'r **Mynegai UV** i 11 tra mae'r Cylched yn rhedeg.

## deeper:uv-index

Mae'r mynegai UV yn rhedeg o 0 i 11 neu fwy. Mae hyd at 2 yn isel. Mae 3 i 5 yn gymedrol: gwisga hufen haul. Mae 8 i 10 yn uchel iawn. Dim ond golau UV mae'r synhwyrydd yn ei weld, felly mae ffenestr sy'n rhwystro UV yn cuddio'r haul oddi wrtho.
