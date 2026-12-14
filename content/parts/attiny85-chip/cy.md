<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Microreolydd bychan iawn mewn sglodyn 8 pin yw'r **ATtiny85**. Mae ganddo bum Pin I/O, wedi'u rhifo 0 i 4, ac mae'n rhedeg Rhaglenni yn C neu Python ar ei gloc 8 MHz ei hun.

Gall Pinnau 0, 1 a 4 wneud PWM, a gall Pinnau 2, 3 a 4 ddarllen folteddau analog. Nid oes ganddo borth Cyfresol, ac mae'n siarad I2C drwy ei galedwedd USI, gan ddefnyddio'r llyfrgell **TinyWireM** yn lle Wire.

Rhowch 5 V iddo ar VCC (Pin 8) a GND ar Bin 4, ac mae ei Raglen yn dechrau.
