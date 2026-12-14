## title

Notalar arasında adım adım

## summary

Bir adım sekansörü, bir saatin her vuruşunda sekiz notadan sonrakini çalar. Yavaş bir 555 vuruşları üretir.

## complete

Sekansör her vuruşta yeni bir nota çalar. CLK üzerindeki her yükselen kenar onu bir adım ilerletir ve sekizden sonra yeniden başlar. 555 hızı belirler: daha yavaş bir saat daha yavaş bir melodi çalar. Bir bas hattı duymak için **Desen** değerini değiştir.

## step:add-sequencer

Bir 555 saati hazır ve saniyede yaklaşık dört kez vuruyor. Bir **adım sekansörü** ekle. VCC bacağı kırmızı kabloya, GND bacağı siyah kabloya gider. CLK bacağı 555'in çıkışına, yani pin 3'e gider.

## step:run-it

**Çalıştır**'a bas. Her vuruş sıradaki notayı çalar. Sonra sekansörü seç ve **Desen** değerini Bas hattı yap.

## tip:run-it

**Çalıştır**'a bas, sonra sekansörü seç ve **Desen** değerini Bas hattı yap.

## hint:needs-sequencer

**Parçalar** çekmecesinden bir **adım sekansörü** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:sequencer-power

Sekansörün VCC bacağı kırmızı kabloyla aynı sütunu paylaşmalı.

## hint:sequencer-ground

Sekansörün GND bacağı siyah kabloyla aynı sütunu paylaşmalı.

## hint:clock-not-on-output

CLK bacağı 555'in çıkışıyla, yani pin 3 ile aynı sütunu paylaşmalı.

## hint:needs-bassline

Sekansörü seç ve **Desen** değerini Bas hattı yap.

## hint:keep-running

Devreyi biraz daha çalışır halde tut.

## hint:no-sound

Saat hiç yükselmiyor. Sekansörün CLK bacağının pin 3'te olduğunu kontrol et.

## hint:stuck-on

Saat hiç düşmüyor. Devreyi biraz daha çalışır halde tut.

## deeper:tempo-from-the-clock

555 saati yaklaşık şu hızda çalışır:

$$ f ≈ 1.44 / ((10 kΩ + 2 × 68 kΩ) × 2.2 µF) ≈ 4.5 Hz $$

Yani sekansör saniyede yaklaşık dört nota çalar. Daha hızlı bir melodi için daha küçük bir kondansatör kullan.
