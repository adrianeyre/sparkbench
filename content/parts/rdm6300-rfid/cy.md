<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Mae'r **RDM6300** yn darllen tagiau EM4100 **125 kHz**, y math hŷn o gerdyn a ffob allwedd a ddefnyddir ar gyfer drysau a chlociau amser. Does dim angen llyfrgell arno i ddechrau: pan ddaw tag yn agos at ei goil antena fflat, mae'n anfon ID y tag allan o **TX** ar **9600 baud**, dro ar ôl tro tra bo'r tag yn aros.

Mae pob neges yn 14 beit: **0x02** i ddechrau, **10 nod hecs** (beit fersiwn a'r ID 4 beit), **2 nod hecs** o swm gwirio (y pum beit i gyd wedi'u cyfuno ag XOR), a **0x03** i orffen. Cysylltwch ei TX ag RX y bwrdd; nid yw ei RX yn cael ei ddefnyddio.

Mae'n rhedeg ar **5 V** yn unig. Nid yw ei dagiau yr un fath â chardiau MIFARE 13.56 MHz: all RC522 na PN532 mo'u darllen, ac all yntau ddim darllen eu rhai nhw. Defnyddiwch yr Ysgogiad **Tag wrth y darllenydd** i ddewis tag. Mae'n addas ar gyfer mynediad drws, clociau amser a pheiriannau bwydo anifeiliaid anwes sy'n adnabod pob tag.
