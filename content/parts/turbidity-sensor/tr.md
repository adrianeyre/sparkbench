<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Bulanıklık algılayıcısı**, suyun ne kadar bulanık olduğunu söyler. Şeffaf probunun içinde kızılötesi bir LED, bir boşluğun karşısındaki bir fototransistöre ışık tutar: sudaki çamur ve parçacıklar ışığı engeller, bu yüzden karşıya daha az ışık geçer.

Üç pini OUT, VCC (5 V) ve GND'dir. OUT, berrak suda (0 NTU) yaklaşık 4.2 V'tur ve NTU = −1120.4 V² + 5742.3 V − 4352.9 eğrisi boyunca 3000 NTU'da yaklaşık 2.6 V'a düşer. OUT'u bir analog pine bağlayın. Daha düşük bir beslemede voltajlar da onunla birlikte küçülür.

Çalıştır sırasında **Bulanıklık**'ı NTU cinsinden ayarlayın: bulaşık makinesi durulama suyu ve çamurlu göletler yüzlerden binlere kadar okur.
