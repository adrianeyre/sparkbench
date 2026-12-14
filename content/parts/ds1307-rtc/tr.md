<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS1307**, gerçek zamanlı bir saattir: saniyeleri, dakikaları, saatleri, günleri, ayları ve yılları sayan ve I2C üzerinden 0x68 adresinde bir karta tarihi ve saati söyleyen bir çiptir. Bir kartın kendi saati her açıldığında sıfırdan başlar. Bu ise saymaya devam eder.

CR2032 düğme pil yuvası olan küçük mavi bir kart üzerindedir. Kartın gücü açıkken saat VCC'den çalışır. Güç gidince pilden devam eder, bu yüzden tekrar açtığında saat hâlâ doğrudur. Pili çıkarırsan (**Düğme pil takılı** seçeneğini kapat) saat her güç kesilmesinde kaybolur: saat durmuş hâlde 1 Ocak 2000'den yeniden başlar, bir Program onu ayarlayana kadar.

Simülatörde saat, Çalıştırma başladığında gerçek tarih ve saatten başlar ve Çalıştırmanın hızında sayar. SQW pini kare dalga verebilir, bir saat kadranında yanıp sönen iki nokta için 1 Hz. Yaklaşık 5 V ister: 3 V'luk pilinin 1,25 katının (yaklaşık 3,75 V) altında pile geçer ve yanıt vermeyi bırakır, bu yüzden 3,3 V'luk bir besleme yetmez.

Fişi çekiliyken saati hatırlaması gereken saatler, zamanlayıcılar ve veri kaydedicileri için uygundur.
