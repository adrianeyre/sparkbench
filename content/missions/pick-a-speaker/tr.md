## title

Bir hoparlör seç

## summary

Hoparlör bir tel bobinidir. 4 Ω, 8 Ω ya da 16 Ω'luk bir hoparlörü 555'in sürebilmesi için bir dirence ihtiyaç vardır.

## complete

Hoparlörün bir nota çalıyor. 100 Ω'luk direnç akımı sınırlar, böylece zamanlayıcı bobini sürebilir. 4 Ω'luk bir hoparlör daha fazla, 16 Ω'luk bir hoparlör daha az akım çekerdi, çünkü akımı sınırlayan tek şey bobindir. Hoparlörün boyutu sesin ne kadar yüksek çıktığını değiştirir, notanın ne kadar tiz olduğunu değil.

## step:add-resistor

555 zamanlayıcı hazır ve bir nota çalıyor. Zamanlayıcının çıkışından (pin 3) boş bir sütuna bir **direnç** ekle. Onu seç ve **Direnç**'i 100 Ω yap.

## step:add-speaker

Direncin boştaki bacağından − rayına bir **hoparlör** ekle. **Hoparlör (16 Ω)** iyi bir başlangıç. **Hoparlör (4 Ω)**, **mini hoparlör** ya da sade hoparlör de olur. + bacağı dirence gider. **Çalıştır**'a bas.

## hint:needs-resistor

**Parçalar** çekmecesinden bir **direnç** sürükle ve 100 Ω yap.

## hint:short-circuit

- ve − taraflar doğrudan birleşmiş. Onları birleştiren kabloyu çıkar.

## hint:resistor-not-on-output

Direncin bir bacağı zamanlayıcının çıkışı olan pin 3 ile aynı sütunu paylaşmalı.

## hint:needs-speaker

**Parçalar** çekmecesinden bir **hoparlör** sürükle.

## hint:speaker-not-in-chain

Zincir şöyle olmalı: pin 3, direnç, hoparlörün + bacağı, hoparlörün − bacağı, − rayı.

## hint:keep-running

Devreyi biraz daha çalışır halde bırak.

## hint:no-sound

Hoparlörden neredeyse hiç akım geçmiyor. Hoparlörün bacaklarını ve direnci kontrol et.

## hint:stuck-on

Akım sürekli geçiyor. Zamanlayıcının kondansatörü olduğunu kontrol et.

## deeper:coil-and-resistor

DC'de hoparlör sadece bobinidir. 100 Ω'luk direnç ve 16 Ω'luk bobin seri bağlıdır, bu yüzden çıkış yüksekken

$$ I ≈ 4.3 V / (100 + 16) Ω ≈ 37 mA $$

4 Ω'luk bir hoparlör burada yaklaşık 41 mA çekerdi. Sınırlamanın çoğunu direnç yapar, yani tek başına küçük bir bobin zamanlayıcıdan çok fazla akım çekerdi.
