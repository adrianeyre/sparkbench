<!-- Mission 118. Words only: the circuit and checks are in figure-of-eight.json. -->

## title

Sekiz çiz

## summary

Çizgi sensörü dizisini robotun önünün ortasına tak, robot da bir sekizi izlesin ve kesişme noktasından dümdüz geçsin.

## complete

Robotun sekizi izledi. Kesişme noktasında bant bir an için bütün sensörlerin altından geçer. Program gittiği yöne gitmeye devam eder, bu yüzden robot dümdüz geçer.

## step:centre-the-array

Dizi robotun önünün en soluna takılı, bu yüzden çizginin üstüne değil yanına bakıyor. Diziyi seç ve **Robotun altına takılı** ayarını **Ön, orta** yap.

## step:eight

**Arena**'yı aç ve **Çalıştır**'a bas. Robot sekizin iki halkasını da izleyip başladığı yere dönmeli, sensörleri de yol boyunca çizginin üstünde kalmalı.

## tip:centre-the-array

Breadboard'daki çizgi sensörü dizisini seç. Ayarları yandaki panelde görünür.

## tip:eight

Tezgâh'ın üstünden **Arena**'yı seç, sonra **Çalıştır**'a bas. Tezgâh'ta çalıştırırsan robot bir desteğin üstünde durur, bu yüzden gidemez. Böyle olursa **Sıfırla**'ya bas ve Arena'da yeniden çalıştır.

## hint:array-not-centred

Çizgi sensörü dizisini seç, sonra Robotun altına takılı altında Ön, orta seçeneğini seç.

## hint:lost-the-line

Robot çizgiden çıktı. Dizinin robotun önünün ortasına takılı olduğunu kontrol et.

## hint:no-lap

Robot henüz başladığı yere dönmedi. Arena'da çalışmaya devam etsin.

## deeper:sensor-placement

Bir sensörün nerede durduğu, neyi okuduğu kadar önemlidir. Bir yana çok kaymış takılırsa dizi, robot çizgi boyunca giderken boş zemine bakar. Gerçek çizgi izleyiciler sensörlerini tekerleklerin önüne koyar, böylece tekerlekler varmadan önce gelen virajı görürler.
