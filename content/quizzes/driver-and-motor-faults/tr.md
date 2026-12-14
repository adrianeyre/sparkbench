## title

Arızalı sürücüler ve motorlar

## summary

Her devre çalışmalı, ama bir şey yanlış. Onu bul.

## question:kicker-flyback

Bir transistör açıldığında bu 5 V’luk solenoidi çalıştırmalı, ama devre kısa devre oluyor. Yanlış olan ne?

## hint:kicker-flyback

Solenoidin üzerindeki diyoda bak. Çizgisi hangi yöne bakmalı?

## explain:kicker-flyback

Diyot ters takılmış. Çizgisi +’ya bakmalı, böylece yalnızca bobin geri tepince iletir. Ters çevrilince + ile transistörü birleştirir ve beslemeyi kısa devre eder.

## question:sn754410-enable

Bu SN754410 motoru döndürmeli, ama motor duruyor. Anahtar açık. Yanlış olan ne?

## hint:sn754410-enable

Bir köprünün motoru sürmeden önce enable pininin yüksek tutulması gerekir.

## explain:sn754410-enable

1. pin, yani enable pini, +’ya bağlı değil. Enable alçakken girişler ne derse desin çipin çıkışları kapalı kalır.

## question:tb6612-standby

Bu TB6612FNG motoru döndürmeli, ama motor duruyor. Yanlış olan ne?

## hint:tb6612-standby

TB6612FNG’nin bütün çipi açıp kapatan bir pini var.

## explain:tb6612-standby

STBY, yani bekleme pini, +’ya bağlı değil. STBY yükselene kadar çip uykuda kalır, bu yüzden motor hiçbir şey almaz.

## question:l298n-ground

Bu L298N modülü motoru döndürmeli, ama hiçbir şey olmuyor. Yanlış olan ne?

## hint:l298n-ground

Bir sürücü modülünün beslemenin − tarafına dönen bir yola ihtiyacı vardır.

## explain:l298n-ground

Modülün GND pini − rayına bağlı değil. Toprak olmadan modülden akım geçemez, bu yüzden motor dönmez.

## question:uln2803-ground

Bir ULN2803 LED’i yakmalı ve solenoidi çekmeli, ama ikisi de kapalı kalıyor. Yanlış olan ne?

## hint:uln2803-ground

Çip çıkışlarını alçağa çeker. O akım nereye gidiyor?

## explain:uln2803-ground

9. pin, yani çipin toprağı, −’ye bağlı değil. Her çıkış anahtarı o pinde biter, bu yüzden hiçbir şey akım çekemez.

## question:uln2003-led-backwards

Bir ULN2003 dizisi bu kırmızı LED’i yakmalı, ama LED karanlık kalıyor. Yanlış olan ne?

## hint:uln2003-led-backwards

LED’in bacaklarına bak. Akım içinden hangi yöne akıyor?

## explain:uln2003-led-backwards

LED ters takılmış. Uzun bacağı (anot) + tarafına, kısa bacağı çipin çıkışına bakmalı.
