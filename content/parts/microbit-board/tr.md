<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**micro:bit tarzı kart**, öğrenmek için yapılmış bir 3.3 V kartıdır. Önünde 5 × 5'lik bir ızgarada 25 kırmızı LED ve A ile B adlı iki düğme vardır. İçinde eğimi ve sarsıntıyı hisseden bir ivmeölçer, bir pusula ve bir sıcaklık algılayıcısı bulunur. Çalıştır sırasında eğimi, sarsıntıyı, pusula yönünü ve sıcaklığı onun Uyarılarıyla ayarlarsınız.

Pinleri alt kenar boyunca altın renkli pedlerdir. Büyük halkalar, 0, 1, 2, 3V ve GND, bağlaması kolay olanlardır; küçük pedler diğer pinlerdir. Tezgâh'ta breadboard'un yanında durur. 5 V'u pinlerinden uzak tutun.

Onu MicroPython ile programlarsınız: `from microbit import *` ile başlayın, sonra `display.show(Image.HEART)`, `button_a.is_pressed()` ya da `accelerometer.get_x()`.
