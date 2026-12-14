## title

Bir piezo disk seç

## summary

Bir piezo disk neredeyse hiç akım istemez. Bir 555 zamanlayıcı, hiç transistör olmadan bir piezo tweeter’ı ya da büyük bir piezo diski sürebilir.

## complete

İki disk de zamanlayıcının çıkışından ses verir. Piezo disk, gerilim değiştiğinde bükülen bir kristaldir, bu yüzden neredeyse hiç akım çekmez. Büyük diskte daha fazla kristal vardır ve tweeter’dan daha kalın, daha gür bir ses verir.

## step:add-piezo

555 zamanlayıcı hazır. Zamanlayıcının çıkışından (pin 3) − rayına bir **piezo disk** ekle. İyi bir başlangıç **piezo tweeter**’dır. **Çalıştır**’a bas.

## step:add-second

İlkinin yanına, bacakları aynı iki sütunda olacak şekilde bir **büyük piezo disk** ekle. İki disk de zamanlayıcının sinyalini paylaşır. **Çalıştır**’a bas.

## hint:needs-piezo

**Parçalar** çekmecesinden bir **piezo disk**, örneğin bir piezo tweeter, sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:piezo-not-on-output

Diskin + bacağı, zamanlayıcının 3. pini ile aynı sütunda olmalı.

## hint:piezo-not-to-minus

Diskin − bacağı − rayına gitmeli.

## hint:keep-running

Devrenin biraz daha çalışmasına izin ver.

## hint:no-sound

Disk hiç yüksek gerilim almıyor. 3. pinde olduğundan emin ol.

## hint:stuck-on

Diskin gerilimi hiç düşmüyor. Zamanlayıcının kondansatörünü kontrol et.

## hint:needs-second

**Parçalar** çekmecesinden ikinci bir **piezo disk** sürükle.

## hint:discs-not-parallel

İki disk de aynı iki sütunu paylaşmalı.

## hint:second-not-to-minus

İkinci diskin − bacağı da − rayına ulaşmalı.

## deeper:a-tiny-capacitor

Piezo disk, aynı zamanda bükülen küçük bir kondansatör gibi davranır. Büyük diskte yaklaşık 60 nF vardır, tweeter’da daha azdır. 555 bu kapasitansı doldurup boşaltır, bu yüzden yalnızca çok küçük bir akım akar. Transistöre gerek olmamasının nedeni budur.
