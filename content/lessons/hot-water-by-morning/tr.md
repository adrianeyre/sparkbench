## title

Sabaha sıcak su

## summary

Bir zaman saati termosifonu gece açar, böylece uyandığında su sıcak olur.

## overview

Birçok ev suyunu bir **daldırma rezistanslı** depoda ısıtır: suyun içinde duran büyük bir ısıtıcı rezistans.

Elektrik gece daha ucuz olabilir. Bu yüzden bir **zaman saati** termosifonu gece geç saatte açar ve sabahtan önce yeniden kapatır. Depo, ihtiyacın olana kadar suyu sıcak tutar.

Zaman saati, kontakları olan bir saattir. Kontakları her gün **açılma saatinde** kapatır, **kapanma saatinde** açar.

## components

- **Şebeke**: 230 V alternatif akım.
- **Zaman saati**: 5 saniye sonra açılır, 25 saniye sonra kapanır.
- **Isıtıcı rezistans**: 3000 W, bir daldırma rezistansı gibi. Suyu 80 °C’ye kadar ısıtır.

## circuit

**Çalıştır** düğmesine bas. Simülasyonun saati gece yarısı başlar. Burada her saniye, gerçek bir gecede çok daha uzun bir süreyi temsil eder.

İlk 5 saniye su soğuk kalır. Sonra zaman saati kapanır ve su ısınır. 25. saniyede açılır ve su yavaşça soğur.

Zaman saatini seç ve **Açılma saati** ile **Kapanma saati** değerlerini değiştir.

## maths

Termosifon şu süre açık kalır:

$$ t_on = {{ timer.offTime - timer.onTime : s }} $$

3000 W’lık bir termosifon 3 kW kullanır. Enerji olarak bu, açık kaldığı her saat için 3 kWh demektir:

$$ E = P × t $$

## deeper:off-peak

Gece tarifeleri, talebin düşük olduğu gece kullanılan elektrik için daha az ücret alır. Zaman saati genellikle şafaktan birkaç saat öncesine ayarlanır. İyi yalıtılmış bir depo günde yalnızca birkaç derece kaybeder, bu yüzden sabah 4’te ısıtılan su akşam hâlâ sıcaktır. Birçok deponun ayrıca su yaklaşık 60 °C olunca rezistansı kapatan bir termostatı vardır.
