<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Y microreolydd ar Arduino Uno, ar ei ben ei hun mewn sglodyn 28 pin, yw'r **ATmega328P**. Mae'n rhedeg yr un Rhaglenni, yn C neu Python, gan ddefnyddio'r un rhifau Pin D0 i D13 ac A0 i A5.

Ar fwrdd bara rhaid i chi roi iddo'r hyn y mae bwrdd yr Uno yn ei roi iddo: 5 V ar VCC (Pin 7) ac AVCC (Pin 20), GND ar Binnau 8 a 22, a gwrthydd tynnu i fyny 10 kΩ o RESET (Pin 1) i 5 V.

Ei Osodiad **Cloc** yw **Mewnol 8 MHz**, sydd heb angen dim byd arall, neu **Grisial allanol**: yna mae angen grisial 16 MHz ar draws XTAL1 ac XTAL2 (Pinnau 9 a 10), â chynhwysydd 22 pF o bob un i GND.
