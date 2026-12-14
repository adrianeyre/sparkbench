## title

Dengeli bir ray

## summary

Bir regülatör, yüksek ve dalgalı bir gerilimi dengeli ve daha düşük bir gerilime çevirir. 18 V'luk bir beslemeden bir ray kur.

## complete

Regülatör 18 V'u dengeli ve daha düşük bir gerilime düşürdü, LED de onunla yandı. 7805 5 V, 7812 12 V, AMS1117 ise 3,3 V verir. Fazla gerilim regülatörde ısıya dönüşür. İki kondansatör dalgalanmaları yumuşatır.

## step:add-regulator

Besleme 18 V veriyor. Bir **regülatör** ekle. **7805**, **7812** ya da **AMS1117** gibi hangisi olursa olur. **IN** bacağını + rayına, **GND** bacağını − rayına bağla. **OUT** bacağını boş bırak.

## step:add-lamp

**OUT** bacağından sonra bir **direnç** ve bir **kırmızı LED** ekle. Direnci 1 kΩ yap. LED'in kısa bacağını − rayına koy. **Çalıştır**'a bas. LED yanar ve çıkış 18 V'un epey altındadır.

## step:add-capacitors

Rayı yumuşatmak için iki **63 V elektrolitik kondansatör** ekle. 18 V küçük bir 16 V'luk kondansatör için fazla olurdu. Birini **IN** ile **GND** arasına, birini **OUT** ile **GND** arasına koy. Uzun bacakları yüksek gerilime gider. **IN**'dekini 100 µF, **OUT**'takini 1 µF yap. **Çalıştır**'a bas.

## hint:needs-regulator

**Parçalar** çekmecesinden bir **regülatör** sürükleyip tahtaya bırak.

## hint:input-not-wired

Regülatörün **IN** bacağı + rayına gitmeli.

## hint:ground-not-wired

Regülatörün **GND** bacağı − rayına gitmeli.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:needs-led

Regülatörün **OUT** bacağından sonra bir **LED** ekle.

## hint:output-voltage

Regülatörün çıkışı doğru değil. Üç bacağının da bağlı olduğunu kontrol et.

## hint:output-low

Neredeyse hiç gerilim çıkmıyor. **IN**'in + rayında, **GND**'nin − rayında olduğunu kontrol et.

## hint:output-high

Çıkış beslemeyle aynı kadar yüksek. LED'i besleyen bacağın **OUT** olduğunu kontrol et.

## hint:led-current

LED'in akımı doğru değil. Direnç 1 kΩ'a ayarlı mı?

## hint:led-dark

LED sönük. Doğru yönde mi ve **OUT** bacağına bağlı mı?

## hint:needs-capacitors

Regülatörün her iki yanına birer tane olmak üzere iki **kondansatör** ekle.

## hint:cap-not-wired

Her kondansatörün kısa bacağı − rayına gider.

## deeper:wasted-heat

Doğrusal bir regülatör kullanmadığını yakar. 18 V'ta bir 7805 13 V düşürür. 100 mA akarken bu 13 × 0,1 = 1,3 W ısı eder. Bu yüzden büyük bir düşüş enerjiyi boşa harcar ve ısınır.

## deeper:dropout

Bir regülatörün çalışması için girişinin çıkışından biraz yüksek olması gerekir. 7805'in girişte yaklaşık 7 V'a ihtiyacı vardır. LM2940, LP2950 ve AMS1117 gibi düşük düşüşlü regülatörler çok daha azıyla idare eder.
