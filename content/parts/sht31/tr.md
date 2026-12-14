<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SHT31** sıcaklığı ve nemi ölçer ve daha hassas ucuz sensörlerden biridir: yaklaşık ±0,3 °C ve ±2 % nem. Her okumayı bir sağlama toplamıyla gönderir, böylece bir kart mesajın yolda karışıp karışmadığını anlayabilir.

VIN, GND, SCL, SDA, AD ve AL olan küçük mavi bir kart üzerindedir. Bir regülatör onun 3,3 V ya da 5 V ile çalışmasını sağlar. I2C ile 0x44 adresinde konuşur, AD'yi yükseğe bağlarsan 0x45 olur, böylece ikisi bir hattı paylaşabilir. AL, kartın sınırlar ayarlayabildiği bir uyarı çıkışıdır.

İçinde küçük bir ısıtıcı vardır. Onu aç, okuma birkaç derece ısınır: sensör çok nemli havada kaldıktan sonra kurutmak için oradadır.
