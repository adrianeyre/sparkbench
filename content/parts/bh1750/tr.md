<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BH1750**, bir çip üzerinde ışık ölçerdir. Işığın ne kadar parlak olduğunu lüks cinsinden ölçer; karanlık bir odada 1 lüksten parlak güneşte 65535 lükse kadar. Sayıyı I2C üzerinden bir karta gönderir. Yüksek çözünürlüklü modda 1 lüks adımlarla (daha ince modda 0,5 lüks) okur; daha hızlı düşük çözünürlüklü mod 4 lüks adımlarla okur.

Beş pinli bir başlığı olan küçük mavi bir kart üzerindedir: VCC, GND, SCL, SDA ve ADDR. Küçük siyah algılayıcı uzak kenara yakındır. ADDR'yi açık veya düşük bırakırsanız 0x23 adresinde yanıt verir; ADDR'yi yüksek bağlarsanız 0x5C'de yanıt verir, böylece ikisi aynı hattı paylaşabilir.

Otomatik lambalar, karanlıkta kısılan ekranlar ve yalnızca "aydınlık" ya da "karanlık" değil gerçek lüks gereken bitki ya da hava durumu kayıt cihazları için uygundur.
