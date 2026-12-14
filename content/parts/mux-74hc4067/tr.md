<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC4067**, on altı kanallı bir analog çoklayıcıdır (multiplexer), burada küçük bir breakout kartında. Dört adres hattı, S0'dan S3'e, C0'dan C15'e kadar kanallardan birini seçer ve onu SIG'e bağlar, her iki yönde. Tek bir analog pin böylece on altı düğmeyi, sürgüyü ya da sensörü, birer birer okuyabilir.

Kartın on altı kanal pini bir kenar boyunca, SIG, S3, S2, S1, S0, EN, VCC ve GND diğer kenar boyunca sıralanır. 2 ile 6 V arasında çalışır. Herhangi bir kanalın açık olması için EN düşük olmalıdır. Her anahtar, 5 V'ta açıkken yaklaşık 70 Ω'dur.

5. kanalı okumak için S0'ı yüksek, S1'i düşük, S2'yi yüksek ve S3'ü düşük yap (5'in ikili hâli), sonra SIG'i oku.
