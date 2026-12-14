## title

Dewis cownter deuaidd

## summary

Mae cownter deuaidd yn cyfrif curiadau cloc ac yn dangos y cyfrif ar bedwar LED.

## complete

Ychwanegodd y cownter un ar bob curiad. Mae'r pedwar LED yn dangos y cyfrif yn ddeuaidd, 1, 2, 4 ac 8. Mae'r 74HC393, y 74HCT393 a'r 74LS393 i gyd yn cyfrif yr un ffordd.

## step:add-chip

Mae amserydd 555 yn gwneud cloc araf, tua dau guriad yr eiliad. Ychwanega sglodyn **cownter deuaidd** ar draws y bwlch canol, wrth ei ymyl. Bydd unrhyw un yn gwneud y tro: 74HC393, 74HCT393 neu 74LS393.

## step:add-leds

Ychwanega'r pedwar **LED**, pob un gyda'i **wrthydd** 330 Ω, o bedair allbwn y cownter i'r ochr −. Gwasga **Rhedeg**. Mae'r LED gwyrdd, y did isaf, yn fflachio ar bob curiad. Mae'r lleill yn fflachio'n arafach.

## hint:needs-chip

Llusga'r sglodyn cownter o'r drôr **Rhannau** i'r bwlch canol.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:needs-leds

Llusga bedwar LED o'r drôr **Rhannau**.

## hint:keep-running

Cadwa fe'n rhedeg am ychydig eiliadau i weld y LEDs yn fflachio.

## hint:never-on

Dydy LED ddim wedi goleuo. Gwna'n siŵr pa ffordd rownd mae pob LED.

## hint:never-off

Mae LED yn aros ymlaen. Gwna'n siŵr fod pob un yn cysylltu â'i allbwn cownter ei hun.

## deeper:binary

Mae pob allbwn yn troi ar hanner cyflymder yr un o'i flaen. Darllena'r LEDs fel 1, 2, 4 ac 8 ac mae'r patrwm yn cyfrif o 0 i 15, yna'n dechrau eto.
