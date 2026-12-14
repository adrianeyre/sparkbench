<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Geiger sayacı**, iyonlaştırıcı radyasyonu sayar. Uzun cam Geiger–Müller tüpü 400 V'ta gazla doludur: içinden geçen her parçacık minicik bir akım çığı yaratır; kart bunu zilinde bir tık, LED'inde bir yanıp sönme ve çıkışında bir darbeye çevirir.

Üç pinli başlığında GND, 5V ve VIN vardır. Adına rağmen VIN çıkıştır: pull-up ile her sayım için yaklaşık 100 µs düşük olur. Onu bir kart pinine bağlayın ve düşen kenarları bir kesmeyle sayın. Sayımlar rastgele gelir: her µSv/sa için dakikada yaklaşık 151.5, bu yüzden arka plan radyasyonu (yaklaşık 0.1 µSv/sa) dakikada 15 civarında verir.

Çalıştır sırasında **Radyasyon düzeyi**'ni µSv/sa cinsinden ayarlayın.
