## title

Bir tuş takımında yaz

## summary

4×4 tuş takımı, bir ızgaradaki on altı tuştur. Bir kart, hangi tuşa bastığını bulmak için satırları ve sütunları tarar.

## complete

Kart tuşunu gördü ve üzerindeki yazıyı yazdırdı. 4×4 tuş takımının 16 değil, 8 teli vardır. Her tuş bir satır telini bir sütun teline bağlar. Kart sütunları tek tek düşük yapar ve onunla birlikte düşük olan satırı arar.

## step:start-board

Bir **mikrodenetleyici** kartı, bir **4×4 tuş takımı** ve yeşil bir LED bağlı. **Çalıştır**'a bas ve **Seri monitör**'ü aç. Kart “Press a key.” der.

## step:press-key

**Tuş takımını** seç ve **5** tuşuna bas. Kart “Key: 5” yazdırır.

## tip:start-board

**Çalıştır**'a bas ve **Seri monitör**'ü aç.

## tip:press-key

Tuş takımını seç ve 5 tuşuna bas.

## hint:needs-keypad

Tuş takımı eksik. **Parçalar** çekmecesinden bir **4×4 tuş takımı**'nı tezgâha sürükle ve karta bağla.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:program-silent

**Çalıştır**'a bas ve kartın Programını başlatması için bir an bekle.

## hint:key-not-seen

Kart tuşu görmedi. **Çalıştır**'a bas, sonra tuş takımını seç ve **5** tuşuna bas. Sekiz teli kontrol et.

## deeper:scanning

On altı pindeki on altı tuş küçük bir kartı tüketirdi. Bir ızgarada yalnızca satırlar artı sütunlar yeter: 4 + 4 = 8 pin. Keypad kütüphanesi aynı anda bir sütunu düşük yapar. Bir satır da düşük okursa, kesiştikleri yerdeki tuşa basılmıştır. Bir telefondaki gibi 3×4 tuş takımı, aynı numarayı 7 telle yapar.
