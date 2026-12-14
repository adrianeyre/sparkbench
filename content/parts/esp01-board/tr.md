<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ESP-01 tarzı modül**, bir ESP8266 Wi-Fi çipinden, flash belleğinden ve bakıra basılmış bir antenden pek fazlası olmayan minicik bir karttır. 3.3 V ile çalışır ve iki sırada yalnızca sekiz pini vardır: 3.3 V, GND, RST, CH_PD, TX, RX, GPIO 0 ve GPIO 2.

Kendine ait USB soketi, voltaj regülatörü ya da sıfırlama devresi yoktur. CH_PD'yi (çip etkinleştirme) 3.3 V'a bağlayın, yoksa hiç başlamaz; ona asla 5 V vermeyin. Mavi LED'i TX pinindedir ve o pin LOW olduğunda yanar. Bu kadar yakın iki sıra pin bir breadboard'a sığmaz, bu yüzden Tezgâh'ta durur ve her pini ayrı ayrı bağlarsınız.

Küçük bir alete Wi-Fi eklemek için kullanın: GPIO 0'da bir düğme ya da GPIO 2'de ağa rapor veren bir LED, C ile programlanmış. Sparkbench'te ağ, tarayıcınızın içinde bir oyun ağıdır.
