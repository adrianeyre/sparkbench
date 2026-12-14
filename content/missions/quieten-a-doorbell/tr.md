## title

Bir kapı zilini sessizleştir

## summary

Bir kapı zili transformatörünün 12 V tarafına bir X2 güvenlik kondansatörü tak.

## complete

X2 kondansatörü transformatörün 12 V tarafına bağlı duruyor. Yalnızca birkaç miliamper geçirir, bu yüzden zil değişmez. Gerçekleri elektriksel gürültüyü emer. Gerçek şebeke elektriğiyle asla çalışma: bu bir simülasyon.

## step:add-the-capacitor

Devre tahtasına bir **X2 güvenlik kondansatörü** ekle. Bir bacağını transformatörün S1’ine, diğer bacağını S2’sine bağla. Kapasitansını 1 µF yap.

## step:run-it

**Çalıştır**’a bas. Zil eskisi gibi çeker. Kondansatörden de küçük bir akım geçer.

## tip:add-the-capacitor

Transformatörden, kondansatörün her bacağıyla aynı sütundaki bir deliğe bağla.

## tip:run-it

Çalıştır’a bas ve çalışır tut.

## hint:no-capacitor

Devre tahtasına bir X2 güvenlik kondansatörü ekle ve 1 µF yap.

## hint:across-secondary

Bir bacağı transformatörün S1’ine, diğer bacağı S2’sine bağla.

## hint:bell-silent

Bobin akım çekmiyor. Devre çalışıyor mu?

## hint:capacitor-idle

Kondansatör henüz akım taşımıyor. Kablolarını kontrol et, sonra çalıştır.

## deeper:x2-rating

X2 kondansatörleri şebekede güvenle arızalanacak şekilde yapılır: biri delinirse yangın çıkarmak yerine açılır. 275 V AC için derecelendirilmişlerdir. Burada 12 V’ta duruyor; 1 µF’lık bir kondansatör orada yaklaşık 4 mA geçirir, çünkü akım 2π çarpı frekans, çarpı kapasitans, çarpı gerilimdir.
