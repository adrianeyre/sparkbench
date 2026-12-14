## title

Büyük yükleri açıp kapatma

## summary

Küçük bir sinyal bir röleyi çalıştırır, röle de ayrı bir yükü açıp kapatır.

## overview

Bir pin ya da bir düğme yalnızca az akım verebilir. Bir lamba, bir motor ya da bir ısıtıcı çok daha fazlasına ihtiyaç duyar. Bu yüzden **başka bir devrenin denetlediği bir anahtar** kullanırız.

İki ana yol var.

- **Transistörün** hareketli parçası yoktur. Hızlı ve küçüktür. Ama akımı tek yöne geçirir ve küçük bir gerilim düşümü vardır.
- **Röle**, metal bir kontağı çeken bir bobindir. İçinde gerçek bir anahtar vardır. Yükü sinyalden ayrı tutar. Daha yavaştır ve klik sesi çıkarır.

Burada bir transistör rölenin bobinini açıp kapatıyor. Rölenin kontakları da ışıkları açıp kapatıyor. İki fikrin birlikte çalıştığını gösterir.

## components

- **DC kaynak**: 5 V.
- **Basmalı düğme**: küçük sinyal.
- **Taban direnci**: 4,7 kΩ.
- **NPN transistör**: röle bobinini açıp kapatır.
- **Röle**: bobin bir kontağı çeker. COM ortadaki kontaktır. NC dinlenirken kapalıdır. NO, bobin açıkken kapanır.
- **Geri besleme diyodu**: bobinin uçlarına bağlanır, ani gerilimi yakalar.
- **İki LED**: NC'de kırmızı, NO'da yeşil. Her birinin 330 Ω'luk bir direnci var.

## circuit

**Çalıştır**'a bas. Röle dinlenme durumunda, bu yüzden kırmızı ışık yanıyor.

Düğmeyi basılı tut. Transistör açılır, bobin akım alır ve kontak değişir. Kırmızı söner, yeşil yanar.

Bırak. Röle geri düşer ve kırmızı geri gelir. Diyodun ani gerilimi yakaladığını görebilirsin.

## maths

Düğmenin yalnızca taban akımını taşıması yeter:

$$ I_B = (V − 0.7) / R_B $$

Bu yaklaşık {{ (supply.voltage - 0.7) / base-resistor.resistance : A }} eder. Bobin çok daha fazlasını çeker, yaklaşık 70 mA. Aradaki farkı transistör kapatır.

Rölenin kontakları 10 ampere kadar taşıyabilir. Yani küçük bir basış, düğmenin taşıyabileceğinden kat kat büyük bir yükü açar. Yük devresinin de bobinden ayrı kendi yolu vardır.

## deeper:thyristor

**Tristör**, kilitlenen bir anahtardır. Küçük bir darbe onu açar ve akım duruncaya kadar açık kalır. Şebeke ışık kısıcıları gibi büyük yüklerde kullanılır. Bu simülatörde henüz tristör yok, bu yüzden burada işi bir röle ya da transistör yapar.
