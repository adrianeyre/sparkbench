<!-- Mission 117. Words only: the circuit and checks are in follow-the-oval.json. -->

## title

Ovali izle

## summary

Dizinin sol ve sağ sensörlerini karta bağla, robot da siyah banttan bir ovalin çevresini baştan sona dolaşsın.

## complete

Robotun çizgiyi kaybetmeden ovalin çevresinde tam bir tur attı. Düz yerlerde ortadaki sensör bandı gördü. Virajlarda bant yandaki bir sensörün altına kaydı ve robot o tarafa döndü.

## step:join-sides

Program ortanın iki yanındaki sensörleri henüz göremiyor. İki kablo ekle: biri dizinin **D2**'sinden kartın 3 numaralı pinine, biri de **D4**'ten 11 numaralı pine.

## step:lap

**Arena**'yı aç ve **Çalıştır**'a bas. Robot ovalin çevresini baştan sona dolaşıp başladığı yere dönmeli, sensörleri de yol boyunca çizginin üstünde kalmalı.

## tip:lap

Tezgâh'ın üstünden **Arena**'yı seç, sonra **Çalıştır**'a bas. Tezgâh'ta çalıştırırsan robot bir desteğin üstünde durur, bu yüzden gidemez. Böyle olursa **Sıfırla**'ya bas ve Arena'da yeniden çalıştır.

## hint:left-missing

Dizinin D2'sini kartın 3 numaralı pinine, hayalet ipucunun gösterdiği yerde bağla.

## hint:right-missing

Dizinin D4'ünü kartın 11 numaralı pinine, hayalet ipucunun gösterdiği yerde bağla.

## hint:lost-the-line

Robot bir virajda çizgiden çıktı. Robot ancak yandaki bir sensör karta çizginin nerede olduğunu söylediğinde dönebilir. İki kabloyu da kontrol et.

## hint:no-lap

Robot henüz başladığı yere dönmedi. Arena'da çalışmaya devam etsin ve virajları izleyip izlemediğini kontrol et.

## deeper:bang-bang

Bu Program ya bir tekerleği durdurur ya da ikisini birden sürer. Hiçbir zaman yumuşakça dönmez. Buna **aç-kapa** kontrol denir, tıpkı ya açık ya kapalı olan bir ısıtıcı gibi. İşe yarar ama robot yalpalar. Daha iyi çizgi izleyiciler, çizgi ortadan uzaklaştıkça daha çok dönmek için analog çıkışları kullanır.
