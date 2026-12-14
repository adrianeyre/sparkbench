## title

Stopwats pedwar digid

## summary

Cyfrifwch funudau ac eiliadau ar ddangosydd pedwar digid, gyda'i golon yn y canol. Dim ond dwy wifren signal sydd ganddo.

## complete

Mae'r stopwats yn cyfrif. Mae'r ddwy wifren yn edrych fel I2C, ond dydyn nhw ddim: mae gan y sglodyn TM1637 ei signal syml ei hun, felly bydd unrhyw ddau Bin ar y bwrdd yn gwneud y tro.

## step:add-display

Mae gan y bwrdd Raglen **C** sy'n cyfrif yr eiliadau ers iddo ddechrau. Dewisa'r bwrdd i'w darllen.

Ychwanega'r **dangosydd 4 digid TM1637**. Gwifra **GND** i **GND**, **VCC** i **5V**, **CLK** i **D2** a **DIO** i **D3**.

## step:run-it

Gwasga **Rhedeg**. Mae'r digidau'n cyfrif i fyny, gyda cholon rhwng y munudau a'r eiliadau.

## tip:run-it

Gwasga **Rhedeg** a gwylia'r digidau.

## hint:needs-display

Llusga **ddangosydd 4 digid TM1637** o'r drôr **Rhannau**.

## hint:display-not-wired

Mae'r dangosydd angen pedair gwifren: **GND** i **GND**, **VCC** i **5V**, **CLK** i **D2** a **DIO** i **D3**.

## hint:display-dark

Mae'r dangosydd yn dywyll. Gwiria nad yw **CLK** a **DIO** wedi'u cyfnewid, yna gwasga **Rhedeg**.

## deeper:segments

Mae pob digid yn saith segment, a dot. Mae'r sglodyn yn cadw'r holl segmentau'n olau i ti, un digid ar y tro, yn gyflym iawn. Dim ond rhif y mae'r bwrdd yn ei anfon bob hyn a hyn. Un segment arall yw'r colon, sy'n cael ei droi ymlaen gan did yn y rhif.
