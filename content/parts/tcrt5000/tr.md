<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Yansıtmalı sensör**, tek bir siyah blokta yan yana duran, ikisi de aynı yöne bakan bir kızılötesi LED ve bir fototransistör taşır. LED'in ışığı transistöre yalnızca önündeki bir şeyden yansıyarak ulaşır. Birkaç milimetre ötedeki beyaz bir yüzey çok ışık geri gönderir; siyah olan ya da uzaktaki olan çok az gönderir.

Dört ucu vardır: LED'in anotu (A) ve katotu (K) ile transistörün kolektörü (C) ve emitörü (E). Kendi dirençleri yoktur. LED ile seri bir direnç (5 V'ta yaklaşık 220 Ω) ve beslemeden kolektöre bir pull-up direnci koyun. Bu durumda kolektörün gerilimi beyaz yüzeyin üstünde düşük, siyah yüzeyin üstünde yüksek olur. Yüzeyden yaklaşık 2 ila 3 mm uzakta en iyi çalışır.

Çoğu çizgi izleme modülünün içindeki sensördür; bir çizgiyi izlemek, bir tekerlekteki işaretleri saymak ve bir yazıcıda kâğıdı fark etmek için kullanılır.
