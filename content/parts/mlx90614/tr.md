<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MLX90614**, kızılötesi bir termometredir: dokunmadan, yöneltildiği şeyin sıcaklığını −70'ten 380 °C'ye kadar ölçer; kendi sıcaklığını (odanınkini) da ölçer. Yuvarlak metal kutusunun tepesindeki küçük bir pencereden yaklaşık 90°'lik bir görüş alanıyla bakar, bu yüzden küçük nesnelere yaklaşın.

Dört pinli küçük bir kart (çoğu zaman GY-906 etiketli) üzerindedir: VIN, GND, SCL ve SDA. Sonunda bir sağlama baytı (PEC) olan SMBus mesajları kullanarak 0x5A adresinde I2C konuşur. Okumalar, açıldıktan saniyenin dörtte biri sonra hazırdır.

Alın termometreleri, bir kupayı ya da kaloriferi kontrol etmek ve bir devredeki sıcak noktaları bulmak için uygundur.
