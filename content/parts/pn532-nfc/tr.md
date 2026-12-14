<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PN532 modülü**, **13.56 MHz NFC** etiketlerini ve MIFARE kartlarını, yani RC522 ile aynı etiketleri okur; her etiketin numarasını (UID'sini) ve belleğini okuyabilir. Baskılı anteni, etiketi tuttuğunuz bobindir.

İki **DIP anahtarıyla** (**Arayüz** Ayarı) seçilen üç yolla konuşabilir: **0x24** adresinde SDA ve SCL üzerinden **I2C**, 8 pinli konnektör üzerinden **SPI** (SCK, MISO, MOSI ve SS) ya da TXD SDA pininde, RXD SCL'de olacak şekilde 115200 baud hızında **UART**. Program, anahtarlarla aynı yolu kullanmalıdır.

Regülatörü sayesinde **3.3 V veya 5 V** ile çalışabilir. Etiket yok, bir kart, bir anahtarlık ya da bilinmeyen bir kart seçmek için **Okuyucuya tutulan etiket** Uyarısını kullanın. Kapı kilitleri, temassız ödeme tarzı okuyucular ve NFC çıkartmalarını okumak için uygundur.
