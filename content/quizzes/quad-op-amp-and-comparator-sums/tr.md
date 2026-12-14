## title

Dörtlü op-amp ve karşılaştırıcı hesapları

## summary

TL074, LM324’ün kurallarını izler. LM2903 ve LM2901 çıkışlarını alçağa çeker.

## question:tl074-follower

Bir TL074’teki op-amp’lardan biri izleyicidir. Girişi, 9 V üzerinde 10 kΩ’un 20 kΩ’un üstünde olduğu bölücüden gelir. Çıkışındaki (1. pin) gerilim nedir?

## explain:tl074-follower

Giriş, 9 V’un üçte ikisidir: 6 V. İzleyici onu kopyalar, bu yüzden çıkış 6 V’tur.

## question:tl074-gain-load

Bir TL074’teki bir op-amp’ın kazancı 2 ve girişi 1,5 V. Çıkışındaki 2,2 kΩ’luk yükten ne kadar akım akar?

## explain:tl074-gain-load

Çıkış 2 × 1,5 V = 3 V’tur. Yük 3 V ÷ 2200 Ω, yaklaşık 1,4 mA taşır.

## question:lm2903-plus

Bir LM2903’ün + girişi, 9 V üzerinde 10 kΩ’un 4,7 kΩ’un üstünde olduğu bölücüden gelir. + girişindeki gerilim nedir?

## explain:lm2903-plus

4,7 kΩ, 9 V’un 4,7 ÷ 14,7’sini alır; bu yaklaşık 2,9 V eder.

## question:lm2903-led

LM2903’ün + girişi (2,9 V) − girişinin (4,5 V) altında, bu yüzden çıkışı alçağa çeker. +9 V ile çıkış arasında sarı bir LED ve 1 kΩ asılı. LED’den ne kadar akım akar?

## explain:lm2903-led

Alçak bir çıkış, − ’ye giden bir anahtar gibi davranır. Direnç yaklaşık 9 − 1,8 = 7,2 V alır, bu yüzden 7,2 V ÷ 1000 Ω yaklaşık 7,2 mA eder.

## question:lm2901-led

Bir LM2901 aynı şekilde kurulmuş, yeşil LED’i 470 Ω’ta. Çıkışı alçağa çekiyor. LED’den ne kadar akım akar?

## explain:lm2901-led

Direnç yaklaşık 9 − 2 = 7 V alır, bu yüzden 7 V ÷ 470 Ω yaklaşık 15 mA eder.

## question:lm2901-resistor

LM2901’in çıkışı alçakken LED’in 470 Ω’luk direncinin uçlarındaki gerilim nedir?

## explain:lm2901-resistor

Yeşil LED 9 V’un yaklaşık 2 V’unu alır, alçak çıkış neredeyse hiç almaz. Direnç yaklaşık 7 V alır.
