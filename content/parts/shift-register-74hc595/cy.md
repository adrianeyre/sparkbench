<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Cofrestr symud yw'r **74HC595** sy'n troi tri Phin bwrdd yn wyth allbwn. Mae'r bwrdd yn anfon beit un did ar y tro: mae'n gosod SER yn uchel neu'n isel, yna'n curo SRCLK, ac mae pob curiad yn symud pob did un lle ymlaen. Unwaith y bydd pob un o'r wyth i mewn, mae curiad ar RCLK yn eu copïo i'r allbynnau QA i QH ar yr un foment, felly nid yw'r LEDau byth yn fflachio tra bod y beit nesaf yn mynd i mewn.

Sglodyn 16 pin ydyw. Mae VCC a GND yn ei bweru o 2 i 6 V. Rhaid i OĒ fod yn isel er mwyn i'r allbynnau weithio, a rhaid i SRCLR̄ fod yn uchel, neu mae'r gofrestr yn cael ei dal yn wag. QH' yw'r did sy'n cwympo oddi ar y pen: gweirio ef i SER ail 74HC595, clociwch y ddau gyda'i gilydd, ac mae tri Phin yn gyrru un ar bymtheg o allbynnau, neu fwy gyda mwy o sglodion.

Gall pob allbwn yrru LED trwy wrthydd. Mae'n addas ar gyfer rhesi o LEDau, digidau 7-segment, graffiau bar LED a byrddau cyfnewid. Yn C mae `shiftOut` yn anfon beit; yn MicroPython mae'r gyrrwr `sr_74hc595_bitbang` yn gwneud hynny.
