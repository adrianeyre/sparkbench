<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PAJ7620**, bir hareket (jest) algılayıcısıdır. Kızılötesi bir LED elinizi aydınlatır ve kendi işlemcisi olan minicik bir kamera onu yaklaşık 5 ile 15 cm uzaktan izler. Dokuz hareketi tanır: yukarı, aşağı, sol, sağ, yaklaşma, uzaklaşma, saat yönünde bir daire, saat yönünün tersine bir daire ve el sallama.

Kartın beş pini vardır: VCC, GND, SCL, SDA ve INT. Regülatörü sayesinde 3.3 V ya da 5 V ile çalışır. I2C adresi 0x73'te yanıt verir ve her hareket gördüğünde INT düşük olur, böylece kart hangisi olduğunu sorabilir.

Dokunmadan çalışan anahtarlar, lambalar ve elinizi sallayarak kontrol ettiğiniz müzik çalarlar için uygundur.
