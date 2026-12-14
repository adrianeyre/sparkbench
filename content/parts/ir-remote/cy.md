<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Rheolydd o bell llaw bach â 21 allwedd yw **teclyn rheoli IR**. Mae cell fotwm y tu mewn yn ei bweru, ac mae LED isgoch ar ei flaen yn anfon y golau. Mae'n eistedd ar y Mainc wrth ymyl y bwrdd bara, heb ddim i'w wifro.

Daliwch allwedd yn ystod Rhediad ac mae'r teclyn yn anfon **neges IR** yr allwedd honno yng nghod NEC. Mae'r neges yn cario Gosodiad **Cyfeiriad** y teclyn (0 oni bai eich bod yn ei newid) a gorchymyn yr allwedd. Daliwch ati ac mae'n anfon cod ailadrodd byr bob 108 ms, nes i chi ollwng gafael. Mae pob derbynnydd IR nad yw wedi'i orchuddio yn ei glywed.

Gallwch glicio neu dapio'r allweddi, neu ddefnyddio'r bysellfwrdd tra bydd y teclyn wedi'i ddewis. Y digidau yw 0 i 9, ac mae gan yr allweddi eraill lythrennau: hofranwch dros allwedd i weld ei llwybr byr.

Mae pob allwedd yn anfon ei rhif gorchymyn ei hun, yr un fath â rheolydd pecyn cyffredin. Power yw 0x45, Mode 0x46 a Mute 0x47. Sain i lawr yw 0x44, I fyny 0x40 a Sain i fyny 0x43. Chwith yw 0x07, OK 0x15 a Dde 0x09. I lawr yw 0x19 a Yn ôl 0x0D. Y digidau yw 0 = 0x16, 1 = 0x0C, 2 = 0x18, 3 = 0x5E, 4 = 0x08, 5 = 0x1C, 6 = 0x5A, 7 = 0x42, 8 = 0x52 a 9 = 0x4A.

Defnyddiwch ef i ddewis lliwiau ar lamp, llywio robot neu symud drwy ddewislen ar sgrin.
