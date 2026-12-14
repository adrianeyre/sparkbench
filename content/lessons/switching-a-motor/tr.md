## title

Bir motoru sürmek

## summary

Bir transistör motoru açıp kapatır, bir diyot da motor durduğunda gelen tekmeyi yakalar.

## overview

Bir motor, LED’den çok daha fazla akım ister. Küçük bir anahtar ya da bir mikrodenetleyici pini bunu taşıyamaz. O yüzden ağır işi bir **transistör** yapar. Tabanına giren küçük bir akım, motordan büyük bir akımın geçmesini sağlar.

Motor aynı zamanda bir tel bobindir. Akımı kestiğinde bobin geri iter. Kısa ve yüksek bir gerilim sivrisi oluşturur. Bu, **tekme**dir. Transistörü bozabilir.

Bir **serbest dolaşım diyodu** bunu çözer. Motorun uçlarına ters yönde bağlanır. Normalde hiçbir şey yapmaz. Tekme geldiğinde akıma bobinin etrafından güvenli bir yol verir.

## components

- **Pil paketi**: 4 × AA pil, yaklaşık 6 V.
- **Anahtar**: bir düğmenin ya da mikrodenetleyici pininin yerini tutar. Kapalı başlar.
- **Taban direnci**: 2,2 kΩ. Taban akımını sınırlar.
- **Darlington transistör**: bir TIP120. Motoru açıp kapatır.
- **DC motor**: yük.
- **Doğrultucu diyot**: serbest dolaşım diyodu, motorun uçlarında.

## circuit

**Çalıştır**’a bas. Motor duruyor.

Anahtarı seç ve **Anahtar açık**’ı işaretle. Motor hızlanır. Biraz zaman alır, çünkü hareket ettirecek bir ağırlığı var.

Tekrar kapat. Motor yavaşlayıp durur. Diyot tekmeyi karşılar, böylece transistör güvende kalır.

## maths

Taban direnci taban akımını belirler. Darlington yaklaşık 1,4 V ister:

$$ I_B = (V − 1.4) / R_B $$

Bu yaklaşık {{ (battery.voltage - 1.4) / base-resistor.resistance : A }} eder. Transistör bunu çok daha büyük bir motor akımına çevirir.

Dönen bir motor kendi gerilimini üretir, yani **ters gerilimi**. Pile karşı iter. Bu yüzden çalışan bir motor, kilitlenmiş bir motordan daha az akım çeker. Şu anda motor {{ I(motor) }} çekiyor, gücü de {{ P(motor) }}.

## deeper:speed

Bir motorun hızını değiştirmek için onu çok hızlı açıp kapat. Buna **PWM** denir. Zamanın yarısında açıksa motor yaklaşık yarı güç alır. Diyot burada daha da önemlidir, çünkü tekme her döngüde olur.
