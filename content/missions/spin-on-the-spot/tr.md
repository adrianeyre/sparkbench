<!-- Mission 113. Words only: the circuit and checks are in spin-on-the-spot.json. -->

## title

Yerinde dön

## summary

Bir tekerleği ileri, öbürünü geri döndür; robot durduğu yerde döner.

## complete

Robotun yerinde döndü. Tekerlekleri aynı hızla ama ters yönlere döndü, bu yüzden robotun ortası yerinden kıpırdamadı. İki tekerleği motorlu olan bir robot, yerinden ayrılmadan böyle döner.

## step:join-enables

Motor sürücü yalnızca **enable** pinleri HIGH olduğunda çalışır. Kart, 5 ve 6 numaralı pinlerini HIGH yapar. İki kablo ekle: biri kartın 5 numaralı pininden sürücünün 1 numaralı pinine, öbürü 6 numaralı pinden sürücünün 9 numaralı pinine.

## step:spin

**Arena**'yı aç ve **Çalıştır**'a bas. Sol tekerlek geri, sağ tekerlek ileri döner. Robotun bir yere gitmeden en az bir tam tur dönmesini izle.

## tip:spin

Tezgâh'ın üstünden **Arena**'yı seç, sonra **Çalıştır**'a bas. Tezgâh'ta çalıştırırsan robot bir desteğin üstünde durur, bu yüzden gidemez. Böyle olursa **Sıfırla**'ya bas ve Arena'da yeniden çalıştır.

## hint:left-enable-missing

Kartın 5 numaralı pinini, hayalet ipucunun gösterdiği yerde sürücünün 1 numaralı pinine bağla.

## hint:right-enable-missing

Kartın 6 numaralı pinini, hayalet ipucunun gösterdiği yerde sürücünün 9 numaralı pinine bağla.

## hint:not-spinning

Robot henüz bir tam tur dönmedi. Çalıştırmanın Arena'da olduğunu ve iki enable kablosunun da takılı olduğunu kontrol et.

## hint:wandered-off

Robot durduğu yerde dönmek yerine uzaklaştı. İki tekerlek de aynı hızla, ters yönlere dönmeli.

## deeper:turn-radius

İki tekerlek aynı yöne farklı hızlarla dönünce robot bir eğri çizerek gider. Fark ne kadar büyükse eğri o kadar dar olur. Hızlar eşit ve ters olunca eğri küçülüp bir noktaya döner: aksın ortasına. İşte bu, yerinde dönmektir.
