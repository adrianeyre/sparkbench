<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LM317**, ayarlayabileceğiniz bir regülatördür. OUT ve ADJ bacakları arasında 1,25 V tutar. İki direnç, elde ettiğiniz gerilimi belirler.

OUT'tan ADJ'ye yaklaşık 240 Ω'luk R1'i koyun. ADJ'den toprağa R2'yi koyun. O zaman OUT, 1,25 V çarpı (1 + R2 / R1) olur. R2 720 Ω iken 5 V elde edersiniz.

Giriş, çıkıştan yaklaşık 2 V yüksek olmalıdır. Değilse çıkış düşer. Çip ayrıca akımını yaklaşık 2 A ile sınırlar. Çok ısınırsa soğuyana kadar kendini kısar.

Bacakları ADJ, OUT ve IN'dir; bu, bir 7805'in sırası değildir. Açıp kısabileceğiniz bir tezgâh beslemesi için kullanırsınız.
