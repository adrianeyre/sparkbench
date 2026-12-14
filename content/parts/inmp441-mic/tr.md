<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**INMP441**, küçük yuvarlak bir kart üzerinde dijital bir MEMS mikrofondur. Voltaj yerine bir karta I2S veri yolu üzerinden 24 bitlik ses örnekleri gönderir: kart SCK'yi (bit saati) ve WS'yi (hangi yuva, sol ya da sağ) sürer, mikrofon da SD üzerinden yanıt verir.

Pinleri L/R, WS, SCK, SD, VDD ve GND'dir. L/R GND'deyken (ya da açık bırakıldığında) sol yuvada gönderir; L/R VDD'deyken sağda. Yalnızca 1.8–3.3 V ile çalışır: 5 V ona zarar verir. Onu ESP32 gibi I2S'li bir kartta, C'de I2S kütüphanesiyle ya da MicroPython'da machine.I2S ile okuyun.

Çalıştır sırasında **Ses düzeyi**'ni (dB) ve **Sesin perdesi**'ni ayarlayın: örneklerin okunması bunları gösterir. Simülatör bilgisayarınızın mikrofonunu asla kullanmaz.
