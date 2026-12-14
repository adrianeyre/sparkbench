<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**RC522 RFID okuyucu**, birkaç santimetre uzakta tutulan kartları ve anahtarlıkları 13,56 MHz'te radyoyla okur. Kartın etrafındaki bakır halka onun antenidir. Her kartın benzersiz bir kimliği, UID'si vardır ve bir kart bunu SPI ile okuyarak bir kartı diğerinden ayırır.

Kartlar MIFARE Classic 1K'dır: UID'nin yanı sıra her biri, 16 baytlık 64 blokta 1 KB bellek taşır. Bir Program, doğru anahtarı verdikten sonra blokları okuyabilir ve yazabilir, böylece bir kart bir isim, bir bakiye ya da bir sayaç taşıyabilir. Blok 0 UID'yi tutar ve değiştirilemez.

Simülatörde **Okuyucudaki etiket** Uyaranı, okuyucuya kartı, anahtarlığı, bilinmeyen bir kartı ya da hiçbirini tutar. Her birinin kendi UID'si vardır ve bir Programın karta yazdığı, Çalıştırmanın geri kalanında onda kalır.

Yalnızca 3,3 V ile çalışır: 3.3V pinine 5 V vermek ona zarar verir. SDA pini, SPI çip seçimidir.

Kapı kilitleri, giriş yapma ve doğru kart için açılan her şey için uygundur.
