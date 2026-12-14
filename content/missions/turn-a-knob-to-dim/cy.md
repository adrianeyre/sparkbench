## title

Troi fotwm i bylu

## summary

Mae amgodiwr cylchdro yn troi rownd a rownd gyda chlic ar bob cam. Mae bwrdd yn cyfrif y clicion ac yn pylu LED.

## complete

Troist y bwlyn dri chlic a chyfrifodd y bwrdd 3. Mae amgodiwr cylchdro yn anfon dau signal pwls, CLK a DT. Mae'r drefn y maen nhw'n newid ynddi yn dweud wrth y bwrdd i ba gyfeiriad y troist, ac mae pob clic yn un cyfrif.

## step:add-encoder

Mae bwrdd **microreolydd** gyda LED melyn ar y bwrdd. Ychwanega **amgodiwr cylchdro**. Cysyllta ei Binnau CLK, DT a SW â phinnau 2, 3 a 4 y bwrdd. Cysyllta ei Bin **+** â Phin 5V y bwrdd, a'i Bin GND â'r wifren ddu.

## step:turn-knob

Gwasga **Rhedeg** ac agor y **Monitor Serial**. Tro'r bwlyn dri chlic. Mae'r bwrdd yn argraffu "Brightness: 3" ac mae'r LED yn tywynnu'n fwy llachar.

## tip:turn-knob

Gwasga **Rhedeg**. Agor y **Monitor Serial**. Tro'r bwlyn dri chlic.

## hint:needs-encoder

Llusga **amgodiwr cylchdro** o'r drôr **Rhannau** i'r **Mainc**.

## hint:short-circuit

Mae ochrau + a − wedi'u cysylltu'n uniongyrchol. Tynna'r Gwifren sy'n eu huno.

## hint:clk-not-on-pin

Rhaid i CLK yr amgodiwr gysylltu â phin 2 y bwrdd.

## hint:dt-not-on-pin

Rhaid i DT yr amgodiwr gysylltu â phin 3 y bwrdd.

## hint:sw-not-on-pin

Rhaid i SW yr amgodiwr gysylltu â phin 4 y bwrdd.

## hint:vcc-not-on-5v

Rhaid i Bin + yr amgodiwr gysylltu â Phin 5V y bwrdd.

## hint:gnd-not-to-minus

Rhaid i Bin GND yr amgodiwr gysylltu â'r wifren ddu.

## hint:turn-not-seen

Dydy'r bwrdd ddim wedi cyfrif tri chlic. Gwasga **Rhedeg**, yna dewisa'r amgodiwr a throi'r bwlyn. Gwiria'r pum gwifren.

## deeper:quadrature

Mae gan yr amgodiwr ddau switsh y tu mewn sy'n agor a chau chwarter tro ar wahân. Tro un ffordd ac mae CLK yn newid cyn DT. Tro'r ffordd arall ac mae DT yn newid yn gyntaf. Dim ond gweld pa un ddaeth gyntaf sy'n rhaid i'r bwrdd ei wneud. Gelwir hynny'n **gwadratur**. Yn wahanol i botensiomedr, does gan amgodiwr ddim stop pen na safle sefydlog: dim ond adrodd pa mor bell y symudodd y mae'n ei wneud.
