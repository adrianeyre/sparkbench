<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADS1115**, 16 bit sonuç veren bir analogdan dijitale çeviricidir. **A0**'dan **A3**'e kadar dört girişinden herhangi birini toprağa göre ya da bir girişi diğerine göre ölçer ve sonucu I2C ile bir karta gönderir.

Bir kazanç ayarı tam ölçeği seçer, ±6,144 V'tan ±0,256 V'a kadar, böylece küçük gerilimler ince ayrıntıyla ölçülebilir. Bir giriş, kazanç ne olursa olsun, besleme geriliminin üstüne ya da toprağın altına asla çıkamaz. Saniyede 8 ile 860 kez çevirir: ne kadar yavaşsa o kadar az gürültü olur.

**ADDR** adresini belirler: açık ya da GND'ye bağlıysa 0x48, VDD'ye bağlıysa 0x49, SDA'ya bağlıysa 0x4A, SCL'ye bağlıysa 0x4B. **ALRT**, bir okumanın hazır olduğunu ya da bir sınırı aştığını bildirebilir. Modülün SDA ve SCL üzerinde kendi pull-up dirençleri vardır. 2 V ile 5,5 V arasında çalışır.

Sensörlerden, pillerden ve köprülerden hassas okumalar almak ve hiç analog girişi olmayan kartlara analog giriş kazandırmak için kullanılır.
