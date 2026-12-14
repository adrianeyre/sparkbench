## title

Ekmeği fırlatan kızartma makinesi

## summary

Bir kesici, ekmek hazır olunca makineyi bir kez kapatır ve kapalı kalır.

## overview

Ekmek kızartma makinesi ekmeğini sıcak tutmaz. Bir kez ısıtır, durur ve ekmeği fırlatır.

Yani anahtarı sıradan bir termostat değil, bir **kesicidir**. Yeterince ısınınca bir kez açılır ve açık kalır. Makine soğuyunca yeniden kapanmaz. Sonraki dilim için kolu yeniden aşağı bastırırsın.

Su ısıtıcıları da aynı şekilde çalışır. Buhar bimetal bir diske çarpar, disk tersine döner ve ısıtıcıyı kapatır.

## components

- **Şebeke**: 230 V alternatif akım.
- **Termostat**: **İşlev** ayarı 150 °C’de **Bir kez kes**.
- **Isıtıcı rezistans**: 1000 W. Tek başına 250 °C’ye ulaşırdı.

## circuit

**Çalıştır** düğmesine bas ve ısıtıcı rezistansı seç. Hızla ısınır.

150 °C’de kesici açılır. Rezistans soğumaya başlar ve kesici, rezistans yeniden soğuduğunda bile açık kalır. Kontaklarını görmek için termostatı seç.

Sonraki dilim için yeniden **Çalıştır** düğmesine bas.

## maths

Açık kalsaydı rezistans {{ heater.maxTemperature : °C }} değerine ulaşırdı. {{ thermostat.setTemperature : °C }} değerinde keser. Bunun süresi:

$$ t = τ × ln((T_max − 20) / (T_max − T_cut)) $$

Isınma süresi τ {{ heater.warmUpTime : s }} iken bu yaklaşık {{ heater.warmUpTime * 0.83 : s }} eder. Daha koyu kızarmış ekmek için ayar sıcaklığını yükselt.

## deeper:real-toasters

Gerçek ekmek kızartma makinelerinin çoğu termostat değil, zamanlayıcı kullanır. Küçük bir kondansatör bir direnç üzerinden dolar; belirli bir gerilime ulaşınca bir elektromıknatıs kolu bırakır ve ekmek fırlar. Kızartma düğmesi direnci, dolayısıyla süreyi değiştirir. Eski makineler kendi küçük rezistansı olan bir bimetal şerit kullanırdı.
