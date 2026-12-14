<!-- Mission 112. Words only: the circuit and checks are in drive-forward.json. -->

## title

İleri sür

## summary

Bir robota motor sürücüyü ekle, sonra Arena'da bir hedef bölgesine gidişini izle.

## complete

Robotun ileri giderek hedef bölgesine girdi. İki tekerlek de aynı hızla ileri döndü, bu yüzden düz bir çizgide gitti. Yolda başı sola ve sağa baktı.

## step:add-driver

Robotun, kart ile motorları arasında bir **motor sürücüye** ihtiyacı var. Kartın bir pini motora yeterli akım veremez, ama sürücü verebilir. Motor sürücü çipini breadboard'un ortasına yerleştir. Kabloları zaten orada.

## step:drive

**Arena**'yı aç ve **Çalıştır**'a bas. Robot iki saniye boyunca ileri gider. Yeşil hedef bölgesinde durmalı ve yolda sola ve sağa bakmalı.

## tip:drive

Tezgâh'ın üstünden **Arena**'yı seç, sonra **Çalıştır**'a bas. Tezgâh'ta çalıştırırsan robot bir desteğin üstünde durur, bu yüzden gidemez. Böyle olursa **Sıfırla**'ya bas ve Arena'da yeniden çalıştır.

## hint:needs-driver

Parça çekmecesinden motor sürücü çipini ekle.

## hint:left-motor-not-on-driver

Sol motorun kablosu sürücünün 3 numaralı pinine ulaşmalı. Çipi hayalet ipucunun gösterdiği yere koy.

## hint:right-motor-not-on-driver

Sağ motorun kablosu sürücünün 11 numaralı pinine ulaşmalı. Çipi hayalet ipucunun gösterdiği yere koy.

## hint:driver-not-on-board

Sürücünün 2 numaralı pini kartın 4 numaralı pinine bağlanmalı. Çipi hayalet ipucunun gösterdiği yere koy.

## hint:missed-goal

Robot hedef bölgesine ulaşmadı. Çalıştırmanın Arena'da başladığını ve iki tekerleğin de ileri döndüğünü kontrol et.

## hint:head-still

Baş dönmedi. Kartın 9 numaralı pininden servoya giden kabloyu kontrol et.

## deeper:h-bridge

Motor sürücünün içinde her motor için bir tane olmak üzere iki **H köprüsü** vardır. Bir H köprüsünde motorun etrafında dört anahtar bulunur. Bir çifti kapatırsan akım bir yöne akar ve motor ileri döner. Öbür çifti kapatırsan akım ters yöne akar ve motor geri döner. Kart sadece hangi çiftin kapalı olacağını seçer. Akımı pil verir.
