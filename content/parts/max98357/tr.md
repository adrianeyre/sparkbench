<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX98357**, I2S girişli küçük bir D sınıfı amplifikatördür. Bir kart ona sesi sayılar halinde, örnek örnek, üç kablo üzerinden gönderir: bit saati (**BCLK**), sol-sağ saati (**LRC**, sözcük seçimi de denir) ve veri (**DIN**). Çip sayıları yeniden sese çevirir ve 4 ile 8 Ω arası bir hoparlörü 3 W'a kadar sürer; başka parça gerekmez ve uğultu toplayacak analog kablo yoktur.

Yedi pinli bir başlığı (LRC, BCLK, DIN, GAIN, SD, GND ve Vin) ve hoparlör için iki yollu vidalı klemensi olan küçük bir kart üzerindedir. 2.5 ile 5.5 V arasında çalışır. **SD** neyi çalacağını voltajıyla seçer: açık bırakılırsa sol ve sağ kanalların ortalamasını; Vin'e bağlıysa solu; bir direnç üzerinden sağı; GND'ye bağlıysa kapanır. **GAIN** ses yüksekliğini ayarlar: açıkken 9 dB, GND'ye 12 dB, Vin'e 6 dB, 100 kΩ üzerinden GND'ye ya da Vin'e 15 dB ya da 3 dB.

Konuşan ya da ses çalan ESP32 projeleri için uygundur: alarmlar, ses efektleri, konuşma ve internet radyosu. BCLK ve LRC yer değiştirmemelidir ve DIN, kartın gönderdiği pine gider.
