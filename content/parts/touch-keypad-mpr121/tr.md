<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Dokunmatik tuş takımı**, hareketli parçası olmadan parmağınızı hisseden 0'dan 11'e kadar 12 pede sahiptir. MPR121 tarzı bir çip her pedi ölçer. Bir pedin yakınındaki parmak onun tuttuğu yük miktarını değiştirir ve okuması düşer.

Çip **I2C** üzerinden 0x5A adresinde, değiştirirseniz 0x5B ile 0x5D arasında konuşur. **IRQ** pini, bir dokunuş başladığında ya da bittiğinde LOW olur. Program hangi pedlere dokunulduğunu okuduğunda bırakır.

3,3 V ile çalışır. Onu 5 V'a bağlamak ona zarar verebilir.

Tezgâh'ta bir Çalıştır sırasında basılı tutmak için bir pede dokunun.
