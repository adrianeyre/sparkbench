<!-- Mission 116. Words only: the circuit and checks are in which-way-is-the-line.json. -->

## title

Çizgi hangi tarafta?

## summary

Robotun altına bir çizgi sensörü dizisi tak. Dizi, siyah çizginin hangi tarafta olduğunu görür ve robot ona doğru döner.

## complete

Robotun çizgiyi buldu ve sonuna kadar izledi. Başta yalnızca ortanın solundaki sensör bandı görüyordu. Program sol tekerleği durdurdu, bu yüzden robot sola dönüp çizginin üstüne çıktı.

## step:add-array

**5 kanallı çizgi sensörü dizisi** ekle. Beş sensörü robotun önünün altında bir sıra hâlinde durur. Her çıkış siyah bir çizginin üstünde HIGH olur. Karta giden kabloları zaten takılı.

## step:find-the-line

**Arena**'yı aç ve **Çalıştır**'a bas. Robot çizginin hemen sağından başlar. Sola dönüp çizginin üstüne çıkmalı, sonra çizgiyi sondaki hedef bölgesine kadar izlemeli.

## tip:find-the-line

Tezgâh'ın üstünden **Arena**'yı seç, sonra **Çalıştır**'a bas. Tezgâh'ta çalıştırırsan robot bir desteğin üstünde durur, bu yüzden gidemez. Böyle olursa **Sıfırla**'ya bas ve Arena'da yeniden çalıştır.

## hint:needs-array

Parça çekmecesinden 5 kanallı çizgi sensörü dizisini ekle.

## hint:array-unpowered

Dizinin VCC'si kartın 5V'una bağlanmalı. Diziyi hayalet ipucunun gösterdiği yere koy.

## hint:left-not-on-board

Dizinin D2 çıkışı kartın 3 numaralı pinine bağlanmalı. Diziyi hayalet ipucunun gösterdiği yere koy.

## hint:middle-not-on-board

Dizinin D3 çıkışı kartın 10 numaralı pinine bağlanmalı. Diziyi hayalet ipucunun gösterdiği yere koy.

## hint:right-not-on-board

Dizinin D4 çıkışı kartın 11 numaralı pinine bağlanmalı. Diziyi hayalet ipucunun gösterdiği yere koy.

## hint:missed-the-end

Robot çizginin sonuna ulaşmadı. Çalıştırmanın Arena'da olduğunu kontrol et.

## hint:lost-the-line

Robot çizgiden çıktı. Dizinin kablolarını kontrol et: sol sensör 3 numaralı pine, sağ sensör de 11 numaralı pine gitmeli.

## deeper:infrared-reflection

Her sensörde yan yana bir kızılötesi LED ve bir ışık sensörü vardır. Beyaz bant ve açık renkli bir zemin ışığın çoğunu geri yollar. Siyah bant ışığı emer. Dizinin üstündeki bir karşılaştırıcı her ölçümü HIGH (koyu) ya da LOW (açık) yapar. **Hassasiyet** düğmesi bunun nerede değişeceğini ayarlar.
