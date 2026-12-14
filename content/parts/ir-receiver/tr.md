<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**IR alıcı**, bir kumandadan gelen görünmez kızılötesi (IR) ışığı yakalar. Yalnızca saniyede 38.000 kez titreşen (38 kHz) ışığı dinler, bu yüzden güneş ışığı ve lambalar onu kandıramaz. Titreşimi ayıklar ve size yalnızca darbe patlamalarının desenini verir.

Üç bacaklı küçük siyah bir kubbedir. Kubbe size dönükken bacaklar sırasıyla OUT, GND ve VCC'dir. 2,7 V ile 5,5 V arasında çalışır. OUT YÜKSEK durur ve her patlama sürdükçe DÜŞÜK olur, bu yüzden **aktif düşüktür**.

Bir kumanda NEC kodunda bir **IR mesajı** gönderir. 9 ms'lik bir patlama ve 4,5 ms'lik bir boşlukla başlar. Sonra 32 bit gelir: adres, ters çevrilmiş adres, komut ve ters çevrilmiş komut. Patlamalar arasındaki kısa boşluklar 0, uzun boşluklar 1 demektir. Bir tuş basılı tutulurken kumanda bunun yerine kısa bir tekrar kodu gönderir.

Tezgâh'ta, kapalı olmayan her IR alıcı her IR mesajını duyar, bu yüzden hiçbir şeyi yöneltmeniz gerekmez. Üzerine bir el koymak için **Örtülü** Ayarını işaretleyin: o zaman hiçbir şey duymaz.

Lambaları, robotları ve menüleri bir kumandayla denetlemek ya da bir kartın diğerine kızılötesi LED ile mesaj göndermesini sağlamak için kullanın.
