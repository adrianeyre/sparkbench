## title

Sweipio synhwyrydd ystumiau

## summary

Mae APDS-9960 yn gweld llaw yn sweipio heibio. Mae bwrdd yn troi pob sweip yn LED wedi'i oleuo.

## complete

Mae dy synhwyrydd ystumiau'n gweithio. Mae gan yr APDS-9960 bedwar synhwyrydd golau bach sy'n gweld llaw yn mynd heibio. Mae'r bwrdd yn gofyn iddo dros I2C pa ffordd aeth y llaw, yn argraffu'r ateb ac yn goleuo'r LED hwnnw. Mae'n rhedeg ar 3.3 V, felly mae ei VCC yn ymuno â Phin 3V3 y bwrdd.

## step:add-sensor

Ychwanega **synhwyrydd ystumiau APDS-9960**. Mae ei VCC yn mynd i Bin **3V3** y bwrdd, **nid** y Pin 5V, a allai ei niweidio. Mae ei GND yn mynd wrth y wifren ddu, ei SDA i **A4** a'i SCL i **A5**.

## step:swipe-left

Gwasga **Rhedeg**. Dewisa'r synhwyrydd a gwasga **Sweipio i'r chwith**. Mae'r bwrdd yn argraffu Left ac mae'r LED melyn yn goleuo.

## tip:swipe-left

Gwasga **Rhedeg**, yna dewisa'r synhwyrydd a gwasga **Sweipio i'r chwith**.

## hint:needs-sensor

Llusga **synhwyrydd ystumiau APDS-9960** o'r drôr **Rhannau**.

## hint:short-circuit

Mae'r ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Wifren sy'n eu huno.

## hint:vcc-not-to-3v3

Rhaid i VCC y synhwyrydd rannu colofn â Phin **3V3** y bwrdd.

## hint:gnd-not-to-minus

Rhaid i GND y synhwyrydd rannu colofn â'r wifren ddu.

## hint:sda-not-on-a4

Rhaid i SDA y synhwyrydd rannu colofn â Phin **A4** y bwrdd.

## hint:scl-not-on-a5

Rhaid i SCL y synhwyrydd rannu colofn â Phin **A5** y bwrdd.

## hint:no-swipe

Dydy'r bwrdd ddim wedi gweld sweip. Gwasga **Rhedeg**, yna gwasga **Sweipio i'r chwith**.

## hint:left-lit

Dydy cerrynt yr LED melyn ddim yn gywir eto.

## hint:no-swipe-seen

Mae'r LED melyn yn dywyll. Gwasga **Rhedeg**, dewisa'r synhwyrydd a gwasga **Sweipio i'r chwith**.

## deeper:more-than-gestures

Mae'r APDS-9960 yn gwneud pedair swydd. Mae'n darllen ystumiau, pa mor agos yw llaw, y lliw o'i flaen, a golau'r ystafell. Mae pob un yn Ysgogiad ar wahân ar y rhan. Dim ond yr ystumiau mae'r Genhadaeth hon yn eu defnyddio.
