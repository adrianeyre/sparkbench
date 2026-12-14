## title

Namau sglodion rhesymeg

## summary

Mae gan gownteri, fflip-fflops, byfferi ac optogyplyddion bob un nam. Dewch o hyd iddo.

## question:counter-clear-high

Mae'r cloc yn fflachio ond nid yw LEDau'r cownter yn newid byth. Pa wifren sy'n anghywir?

## hint:counter-clear-high

Dylai mewnbwn ailosod cownter aros yn isel er mwyn cyfrif.

## explain:counter-clear-high

Mae gwifren ychwanegol yn dal mewnbwn ailosod y cownter yn uchel. Ni all cownter sy'n cael ei ddal mewn ailosod gyfrif: mae ei allbynnau'n aros yn isel.

## question:counter-unpowered

Mae'r cloc yn fflachio ond mae LEDau'r cownter yn aros yn dywyll. Pa wifren sy'n anghywir?

## hint:counter-unpowered

Pin 14 yw cyflenwad + y sglodyn.

## explain:counter-unpowered

Mae'r wifren i bin 14 wedi llithro un golofn, felly does gan y cownter ddim pŵer.

## question:flip-flop-no-feedback

Dylai'r fflip-fflop fflachio ei LED ar hanner cyflymder y cloc. Mae'r LED yn aros yn dywyll. Pa wifren yw'r broblem?

## hint:flip-flop-no-feedback

Mae allbwn Q̄ yn bwydo'n ôl i'r mewnbwn D.

## explain:flip-flop-no-feedback

Mae'r wifren o D (pin 2) allan o'i lle. Heb ddim ar D, nid yw'r fflip-fflop yn newid cyflwr.

## question:flip-flop-ground-wrong

Mae'r cloc melyn yn fflachio ond mae LED y fflip-fflop yn aros yn dywyll. Pa wifren sy'n anghywir?

## hint:flip-flop-ground-wrong

Pin 7 yw cyflenwad − y sglodyn.

## explain:flip-flop-ground-wrong

Mae'r wifren o bin 7 yn mynd at y cledr +. Mae'r ddau bin cyflenwad ar +, felly does gan y fflip-fflop ddim pŵer.

## question:schmitt-nand-disabled

Dylai'r fflachiwr NAND Schmitt hwn fflachio ei LED. Mae'r LED yn aros yn dywyll. Pa gydran sydd wedi'i gosod yn anghywir?

## hint:schmitt-nand-disabled

Mae'r switsh yn galluogi'r giât.

## explain:schmitt-nand-disabled

Mae'r switsh galluogi i ffwrdd. Gyda mewnbwn yn isel, mae allbwn y NAND yn aros yn uchel, felly nid yw'r cloc yn rhedeg.

## question:buffer-unpowered

Mae'r synhwyrydd yn darllen golau ond mae LED y byffer yn aros yn dywyll. Pa wifren sy'n anghywir?

## hint:buffer-unpowered

Pin 1 yw cyflenwad + y sglodyn hwn.

## explain:buffer-unpowered

Mae'r wifren i bin 1 wedi llithro un golofn, felly does gan y byffer ddim pŵer.

## question:buffer-led-backwards

Mae allbwn byffer 74HC4050 yn uchel ond mae ei LED yn aros yn dywyll. Beth yw'r broblem?

## hint:buffer-led-backwards

Gwiriwch pa ffordd mae'r LED yn wynebu.

## explain:buffer-led-backwards

Mae'r LED am yn ôl, felly nid oes cerrynt yn mynd drwyddo.

## question:opto-input-open

Mae'r switsh ymlaen ond mae LED yr optogyplydd yn aros yn dywyll. Pa wifren yw'r broblem?

## hint:opto-input-open

Mae angen llwybr yn ôl i − ar yr LED y tu mewn i'r sglodyn.

## explain:opto-input-open

Mae'r wifren o gatod y sglodyn (pin 2) i − allan o'i lle. Does gan yr LED mewnol ddim llwybr dychwelyd, felly nid yw byth yn goleuo ac nid oes dim yn croesi'r bwlch.

## question:opto-weak-input

Mae'r switsh ymlaen ond mae LED allbwn y 4N35 hwn bron yn dywyll. Pa gydran sydd â gwerth anghywir?

## hint:opto-weak-input

Darllenwch werth y gwrthydd mewnbwn.

## explain:opto-weak-input

Mae'r gwrthydd mewnbwn yn 1 MΩ, felly dim ond ychydig o µA sy'n llifo drwy'r LED y tu mewn i'r sglodyn. Does bron dim golau'n croesi'r bwlch.
