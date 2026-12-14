<!-- Mission 114. Words only: the circuit and checks are in drive-a-square.json. -->

## title

Kare çiz

## summary

İleri git, çeyrek tur dön ve bunu dört kez yap: robot bir kare çizer.

## complete

Robotun bir kare çizdi ve başladığı yerin yakınında durdu. Her kenar düz bir gidişti. Her köşe, yerinde yapılan bir çeyrek turdu. Her birinin ne kadar süreceğini Program belirler.

## step:join-right-motor

Sağ motora hangi yöne döneceği henüz söylenemiyor. İki kablo ekle: biri kartın 8 numaralı pininden sürücünün 10 numaralı pinine, öbürü 2 numaralı pinden sürücünün 15 numaralı pinine.

## step:square

**Arena**'yı aç ve **Çalıştır**'a bas. Robot ileri gider, sonra yerinde sola döner ve bunu dört kez yapar. Uzak köşedeki hedef bölgesinin üstünden geçmeli ve tam bir tur dönmeli.

## tip:square

Tezgâh'ın üstünden **Arena**'yı seç, sonra **Çalıştır**'a bas. Tezgâh'ta çalıştırırsan robot bir desteğin üstünde durur, bu yüzden gidemez. Böyle olursa **Sıfırla**'ya bas ve Arena'da yeniden çalıştır.

## hint:right-input-a-missing

Kartın 8 numaralı pinini, hayalet ipucunun gösterdiği yerde sürücünün 10 numaralı pinine bağla.

## hint:right-input-b-missing

Kartın 2 numaralı pinini, hayalet ipucunun gösterdiği yerde sürücünün 15 numaralı pinine bağla.

## hint:missed-corner

Robot uzak köşeye ulaşmadı. Düz kısımlarda iki tekerleğin de ileri döndüğünü kontrol et.

## hint:not-turned-round

Robot henüz tam bir tur dönmedi. Her köşede sağ tekerleğin ileri, sol tekerleğin geri döndüğünü kontrol et.

## deeper:dead-reckoning

Robot nerede olduğunu bilmez. Sadece bir süre gider ve bir süre döner. Buna **parakete hesabı** denir. Her köşede küçük hatalar birikir, bu yüzden birçok kareden sonra robot yolundan kayar. Gerçek robotlar yolda kalmak için tekerlek sayaçları ya da pusula gibi sensörlerle kontrol eder.
