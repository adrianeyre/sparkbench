<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**nRF24L01**, küçük bir 2,4 GHz radyodur. Bir odanın karşısındaki diğer nRF24L01 modüllerine, her biri en fazla 32 bayt olan kısa mesajlar gönderir. Bir kart onu kurar ve mesajları SPI ile (CE, CSN, SCK, MOSI ve MISO) ona iletir. Bir mesaj geldiğinde ya da bir gönderme bittiğinde IRQ pini LOW olur.

İki radyo, yalnızca her konuda anlaştıklarında birbirini duyar: aynı kanal (0 ile 125), aynı veri hızı (250 kbps, 1 Mbps veya 2 Mbps), aynı yük boyutu ve göndericinin yazdığı, alıcının üzerinde bir okuma borusu (reading pipe) açık olduğu beş baytlık bir adres. Alıcı dinliyor olmalıdır. Bir mesaj geçtiğinde alıcı bir onay geri gönderir, böylece gönderici geldiğini bilir.

Yalnızca 3,3 V ile çalışır: 5 V ona zarar verir, ancak sinyal pinleri 5 V'luk bir kartın seviyelerini kabul eder. Göndermek kısa akım patlamaları çeker, bu yüzden VCC ile GND arasına, tam modülün yanına 10 µF'lık bir kondansatör koy. O olmadan radyo sıfırlanır ya da mesaj kaçırır. 2×4 başlığı breadboard'a uymaz, bu yüzden Tezgâhta durur ve pinlerine kablo çekersin.
