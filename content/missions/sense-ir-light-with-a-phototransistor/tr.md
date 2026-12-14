## title

Bir fototransistörle IR ışığını algıla

## summary

IR fototransistör, kızılötesi ışık çarptığında akım geçirir. IR karardığında bir LED’i yakmak için bir tane kullan.

## complete

IR dedektörün çalışıyor. Fototransistörün üzerindeki kızılötesi ışık, akımın C bacağından E bacağına geçmesini sağlar, bu yüzden C alçak kalır. Kızılötesini kes, iletmeyi bırakır. C yükselir ve NPN transistör LED’i açar.

## step:add-photo

Bir **IR fototransistör** ekle. C bacağı, iki 10 kΩ direncin buluştuğu sütuna gider. E bacağı siyah kablonun yanına gelir. **Çalıştır**’a bas. IR ışığı parlak, bu yüzden LED sönük kalır.

## step:cut-the-ir

Fototransistörü seç ve **IR ışığı**’nı 0,01 mW/cm²’ye indir. LED yanar.

## tip:cut-the-ir

Fototransistörü seç, sonra Devre çalışırken **IR ışığı**’nı aşağı kaydır.

## hint:needs-photo

**Parçalar** çekmecesinden bir **IR fototransistör** sürükle.

## hint:short-circuit

- ve − tarafları doğrudan bağlı. Onları birleştiren Kabloyu kaldır.

## hint:photo-not-in-loop

Fototransistörden hiç akım geçmiyor. C bacağı iki 10 kΩ dirençle, E bacağı siyah kabloyla aynı sütunda olmalı.

## hint:e-not-to-minus

Fototransistörün E bacağı siyah kabloyla aynı sütunda olmalı.

## hint:led-dark

LED yanıyor, ama IR ışığı parlak. Fototransistörün bacaklarını kontrol et.

## hint:led-lit-early

LED yanıyor, ama IR ışığı parlak. Fototransistörün bacaklarını kontrol et.

## hint:led-lit

LED akımı henüz doğru değil.

## hint:ir-still-bright

LED hâlâ sönük. Fototransistörü seç ve **IR ışığı**’nı 0,01 mW/cm²’ye indir.

## deeper:invisible-light

Gözlerin kızılötesi ışığı göremez, ama bir fototransistör görebilir. Taban bölgesine düşen ışık bir akım oluşturur; bu akım, bir transistörün tabanına giren akım gibi yükseltilir. Uzaktan kumandalarda, çizgi sensörlerinde ve ışın kesilme alarmlarında kullanılır.
