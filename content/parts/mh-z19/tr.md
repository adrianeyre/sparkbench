<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MH-Z19**, karbondioksiti (CO₂) kızılötesi ışıkla (NDIR) ölçer: CO₂ kızılötesinin bir rengini emer, bu yüzden altın renkli odacığından geçen o ışık ne kadar azsa o kadar çok CO₂ vardır. 400 ile 5000 ppm arası okur. Temiz dış hava yaklaşık 420 ppm'dir; havasız bir sınıf 1500'ü geçebilir.

Seri üzerinden 9600 baud'da 9 baytlık komutlara yanıt verir (3.3 V düzeyleri, bu yüzden 5 V ve 3.3 V'luk kartlarla çalışır) ve düzeyi PWM ile de verir: her 1004 ms'lik döngüde 2 ms artı her 5 ppm için 1 ms yüksek; pulseIn ile okunur. 5 V gerekir ve yaklaşık bir dakika ısınır; o zamana kadar 400 ppm okur. HD'yi 7 saniye düşük tutmak şu anki düzeyi 400 ppm olarak ayarlar.

Bir odaya ne zaman pencere açılacağını söyleyen CO₂ ölçerler için uygundur.
