<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**433 MHz verici**, var olan en ucuz radyo bağlantısının gönderen yarısıdır. DATA pini HIGH iken 433 MHz'de bir radyo taşıyıcısı gönderir; DATA LOW iken sessizdir. Taşıyıcıyı böyle açıp kapatmaya genlik kaydırmalı anahtarlama (ASK) ya da aç-kapa anahtarlama denir.

Üç pinli küçük, kare, yeşil bir karttır: DATA, VCC ve GND. VCC 3 ile 12 V arası alır ve daha çok volt daha uzağa gönderir. Yuvarlak metal kutusu, frekansı sabitleyen SAW rezonatörüdür. ANT pedine lehimlenmiş 17 cm'lik bir kablo (dalga boyunun dörtte biri) menzili çok uzatır.

Tek başına yalnızca bir taşıyıcıyı açıp kapatır, bu yüzden bir kart bir mesajı başlangıç deseni ve sağlama toplamı olan bir darbe dizisine çevirmek için RadioHead kütüphanesini (`RH_ASK`) kullanır. Aynı frekanstaki bir 433 MHz alıcı onu duyar. Aynı modüller 315 MHz için de vardır; bir 315 MHz çifti bir 433 MHz çiftini duyamaz. Kablosuz kapı zilleri, uzaktan anahtarlar ve basit algılayıcı işaretçileri için uygundur.
