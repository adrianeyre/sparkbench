## title

Darllen synhwyrydd tywydd

## summary

Mae DHT11 neu DHT22 yn mesur tymheredd a lleithder ac yn eu hanfon i fwrdd ar un wifren.

## complete

Mae dy synhwyrydd tywydd yn gweithio. Mae'r DHT yn anfon ffrwydrad byr o guriadau i'r bwrdd ar ei wifren DATA, sy'n dal y tymheredd a'r lleithder. Mae'r bwrdd yn eu hargraffu bob dwy eiliad. Pan fydd y tymheredd yn pasio 28 °C, mae'r Rhaglen yn goleuo'r LED. Mae DHT22 yn fwy manwl gywir na DHT11.

## step:add-sensor

Ychwanega synhwyrydd **DHT22**. Bydd **DHT11** yn gwneud yr un gwaith. Mae ei VCC yn mynd i bin **5V** y bwrdd a'i GND wrth y wifren ddu. Mae ei DATA yn mynd i bin **D2** y bwrdd.

## step:warm-the-air

Gwasga **Rhedeg** ac agor y **Monitor Serial**. Mae'r bwrdd yn argraffu'r tymheredd a'r lleithder. Dewisa'r synhwyrydd a chodi'r **Tymheredd** i 30 °C. Mae'r LED yn goleuo.

## tip:warm-the-air

Gwasga **Rhedeg**, yna dewisa'r synhwyrydd a chodi'r **Tymheredd**.

## hint:needs-sensor

Llusga **DHT22** neu **DHT11** o'r drôr **Rhannau**.

## hint:short-circuit

Mae'r ochrau + a − wedi'u huno'n uniongyrchol. Tynna'r wifren sy'n eu huno.

## hint:vcc-not-to-5v

Mae'n rhaid i VCC y synhwyrydd rannu colofn â phin **5V** y bwrdd.

## hint:gnd-not-to-minus

Mae'n rhaid i GND y synhwyrydd rannu colofn â'r wifren ddu.

## hint:data-not-on-d2

Mae'n rhaid i DATA y synhwyrydd rannu colofn â phin **D2** y bwrdd.

## hint:no-reading

Nid yw'r bwrdd wedi argraffu darlleniad. Gwasga **Rhedeg**, arhosa ychydig eiliadau a gwiria'r tair gwifren.

## hint:led-lit

Nid yw cerrynt y LED yn iawn eto.

## hint:air-still-cool

Mae'r LED yn dywyll. Dewisa'r synhwyrydd a chodi'r **Tymheredd** uwchlaw 28 °C tra mae'r Cylched yn rhedeg.

## deeper:dht11-or-dht22

Mae'r DHT11 yn rhoi graddau cyfan, o 0 i 50 °C, a lleithder o 20 i 90 %. Mae'r DHT22 yn rhoi degfedau gradd, o −40 i 80 °C, a lleithder o 0 i 100 %. Mae angen dwy eiliad rhwng darlleniadau ar y ddau. Mae eu Rhaglenni'n defnyddio'r un llyfrgell, ond rwyt ti'n dweud wrthi pa un sydd gennyt.
