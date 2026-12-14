<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LoRa modülü**, uzun menzilli bir radyodur. SX1278 ya da RFM95 gibi bir çip kullanır ve her paketi yükselen "cıvıltılar" halinde geniş bir banda yayar, böylece minicik bir sinyal bile duyulabilir: açık arazide birkaç kilometre, aylarca dayanan bir pille. Karşılığında yavaştır, saniyede yalnızca birkaç yüz bayt gönderir.

Kartın sekiz pini vardır: SPI için GND, 3.3V, MISO, MOSI, SCK ve NSS; onu sıfırlamak için RST; ve bir paket gönderildiğinde ya da geldiğinde HIGH olan DIO0. Yalnızca 3.3 V ile çalışır. Radyo metal kalkan kutusunun altındadır ve sarmal yay onun antenidir.

İki LoRa modülü birbirini yalnızca dört şeyi paylaştıklarında duyar: frekans (433 MHz gibi), yayılma faktörü (7'den 12'ye: yüksek olan daha yavaştır ama daha uzağa ulaşır), bant genişliği (125 kHz gibi) ve eşitleme sözcüğü (iki Program da değiştirmedikçe 0x12). C'deki `LoRa` kütüphanesi ve Python'daki `lora` modülü bunları ayarlar. Hava istasyonları, tarla algılayıcıları ve işaretçiler için uygundur.
