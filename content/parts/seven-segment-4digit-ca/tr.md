<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**4 haneli 7 segmentli ekran**, dört rakamı tek bir blokta, yalnızca 12 pinle tutar. Bu ortak anotlu sürümde her hanenin, sekiz LED'inin anotlarına bağlı kendi ortak pini (D1'den D4'e) vardır. Segment pinleri (a'dan g'ye ve dp) dört hanenin hepsi tarafından paylaşılır.

Ortak katotlu sürümden farkı budur: burada bir hane, pini **yüksek** sürülerek seçilir ve bir segment, pini **düşük** sürüldüğünde yanar. Biri için yazılmış bir Program, düzeyler değiştirilene kadar diğerinde doğru şeyi göstermez.

Dört farklı rakam göstermek için **çoğullama** yapın: bir hane seçin, segmentlerini ayarlayın, birkaç milisaniye bekleyin, sonra devam edin. Yeterince hızlı yapılırsa gözünüz onları sabit bir sayıda birleştirir. Her segment pinine bir direnç koyun.

Saatler, zamanlayıcılar ve sayaçlar için kullanılır.
