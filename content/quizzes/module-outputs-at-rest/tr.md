## title

Dinlenme durumunda modül çıkışları

## summary

Her modül olağan dışı bir şey algılamıyor. OUT pinindeki gerilimi ya da bir LED'in taşımasına izin verdiği akımı tahmin et.

## question:flame-at-rest

Bir alev sensörü modülünün 5 V beslemesi var ve alev görmüyor. OUT pinindeki gerilim nedir?

## explain:flame-at-rest

Alev sensörü OUT'u yalnızca alev gördüğünde aşağı çeker. Dinlenme durumunda içindeki bir direnç OUT'u besleme gerilimine, yani 5 V'a çeker.

## question:line-sensor-over-white

Bir çizgi izleme sensörünün 5 V beslemesi var ve düz kağıdın 10 cm üstünde duruyor. OUT pinindeki gerilim nedir?

## explain:line-sensor-over-white

Sensör OUT'u yalnızca bir yüzeye çok yakınken aşağı çeker. 10 cm'de içindeki bir direnç OUT'u besleme gerilimine, yani 5 V'a çeker.

## question:knock-at-rest

Bir vuruş sensörü modülünün 5 V beslemesi var ve kimse vurmuyor. OUT pinindeki gerilim nedir?

## explain:knock-at-rest

Vuruş sensörü bir vuruş hissettiğinde OUT'u aşağı çeker. Dinlenme durumunda bir direnç OUT'u besleme gerilimine, yani 5 V'a çeker.

## question:reed-module-no-magnet

Bir reed anahtar modülünün 3,3 V beslemesi var ve yakında mıknatıs yok. OUT pinindeki gerilim nedir?

## explain:reed-module-no-magnet

Mıknatıs, reed anahtarı kapatarak OUT'u aşağı çeker. Mıknatıs yokken bir direnç OUT'u besleme gerilimine, yani 3,3 V'a çeker.

## question:heat-switch-cool

Bir ısı anahtarı modülü serin bir odada OUT'u düşük tutar. 330 Ω'luk bir direnç ve kırmızı bir LED, 5 V beslemeden OUT'a gider. LED yaklaşık 1,8 V düşürür. Hangi akım akar?

## explain:heat-switch-cool

Serin bir odada modülün anahtarı OUT'u toprağa bağlar, yani akımın geri dönecek bir yolu vardır. Direncin uçlarında 5 − 1,8 = 3,2 V vardır. 3,2 V ÷ 330 Ω yaklaşık 9,7 mA eder.

## question:gas-in-clean-air

Bir gaz sensörü modülü temiz havada OUT'u düşük tutar. 470 Ω'luk bir direnç ve kırmızı bir LED, 9 V beslemeden OUT'a gider. LED yaklaşık 1,8 V düşürür. Hangi akım akar?

## explain:gas-in-clean-air

Temiz havada modülün anahtarı OUT'u toprağa bağlar. Direncin uçlarında 9 − 1,8 = 7,2 V vardır. 7,2 V ÷ 470 Ω yaklaşık 15 mA eder.

## question:water-module-dry

Bir su sensörü modülü pedleri kuruyken OUT'u düşük tutar. 1 kΩ'luk bir direnç ve kırmızı bir LED, 5 V beslemeden OUT'a gider. LED yaklaşık 1,8 V düşürür. Hangi akım akar?

## explain:water-module-dry

Pedler kuruyken modülün anahtarı OUT'u toprağa bağlar. Direncin uçlarında 5 − 1,8 = 3,2 V vardır. 3,2 V ÷ 1000 Ω, 3,2 mA eder.

## question:voltage-module-on-nine

Bir gerilim sensörü modülü 9 V'luk bir pili ölçer. Gerilimi 5'e böler. S pinindeki gerilim nedir?

## explain:voltage-module-on-nine

Modülün iki direnci pilin gerilimini 4'e 1 oranında paylaşır. S pini 9 V'un beşte birini alır: 1,8 V.
