## title

Bir pasif buzzer seç

## summary

Pasif bir buzzerın kendi melodisi yoktur. Bir 555 zamanlayıcı ona sinyal verir ve o perdede çalar.

## complete

Buzzerın bir nota çalıyor. 555 çıkışını saniyede yüzlerce kez açıp kapar. Pasif bir buzzer o sinyali izler, yani nota zamanlayıcının belirlediği notadır. Manyetik buzzer ve mini piezo buzzer da aynı şekilde çalışır; sesleri ve çektikleri akım farklıdır.

## step:add-capacitor

555 zamanlayıcı ve iki direnci hazır. Zamanlayıcının 2 ve 6 numaralı pinlerinden − rayına bir **seramik kondansatör** ekle. 100 nF tam uygundur.

## step:add-buzzer

Zamanlayıcının çıkışından (3. pin) − rayına bir **pasif buzzer** ekle. **Manyetik buzzer** ya da **mini piezo buzzer** da olur. **Çalıştır**'a bas.

## hint:needs-capacitor

**Parçalar** çekmecesinden bir **seramik kondansatör** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:capacitor-not-on-timer

Kondansatörün bir bacağı 2 ve 6 numaralı pinlerden gelen Kabloyla aynı sütunu paylaşmalı. Diğer bacağı − rayına gider.

## hint:needs-buzzer

**Parçalar** çekmecesinden bir **pasif buzzer** sürükle.

## hint:buzzer-not-on-output

Buzzerın + bacağı zamanlayıcının 3. pini ile aynı sütunu paylaşmalı.

## hint:buzzer-not-to-minus

Buzzerın − bacağı − rayına gitmeli.

## hint:keep-running

Devreyi biraz daha çalışır tut.

## hint:no-sound

Buzzer hiç yüksek gerilim almıyor. Kondansatörü ve buzzerın 3. pinde olup olmadığını kontrol et.

## hint:stuck-on

Buzzerın gerilimi hiç düşmüyor. Zamanlayıcı durum değiştirmiyor. Kondansatörü kontrol et.

## deeper:passive-or-active

Pasif bir buzzer, gerilim değişince hareket eden bir bobin ya da kristalden ibarettir. Perde sinyalden gelir, yani tek bir buzzer birçok nota çalabilir. Aktif bir buzzerın kendi osilatörü vardır ve hep tek bir nota çalar. Pasif olanın üretimi daha ucuzdur ve 555 ya da bir kartın tone() işlevi gibi bir sinyal kaynağına ihtiyaç duyar.
