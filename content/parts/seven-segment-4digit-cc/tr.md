<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**4 haneli 7 segmentli ekran**, dört rakamı tek bir blokta, yalnızca 12 pinle tutar. Bu ortak katotlu sürümde her hanenin, sekiz LED'inin katotlarına bağlı kendi ortak pini (D1'den D4'e) vardır. Segment pinleri (a'dan g'ye ve dp) dört hanenin hepsi tarafından paylaşılır.

Bu yüzden dört haneyi aynı anda farklı sayılarla yakamazsınız. Bunun yerine **çoğullama** yaparsınız: bir hanenin pinini düşüğe çekin, sayısı için segmentleri ayarlayın, birkaç milisaniye bekleyin, sonra bir sonraki haneye geçin. Yeterince hızlı yapılırsa gözünüz yanıp sönmeleri birleştirir ve dört hane de yanıyor görünür. Buna görme kalıcılığı denir.

Her segment pinine bir direnç koyun, hane pinlerine değil; böylece her segment aynı güvenli akımı alır. Her hane zamanın yalnızca dörtte birinde yanar, bu yüzden tek bir haneden biraz daha soluk görünür.

Saatler, zamanlayıcılar ve sayaçlar için kullanılır.
