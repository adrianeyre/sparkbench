<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Pico 2 tarzı kart**, Pico tarzı kartın daha hızlı devamıdır. RP2350 çipi, aynı sırada aynı 40 pini ve aynı 3.3 V mantığı vardır, bu yüzden Pico için kurulmuş bir devre burada da çalışır. Kendi LED'i GP25'tedir.

En büyük farkı, çoğu GPIO pininin 5 V'a dayanıklı olmasıdır: bir algılayıcıdan gelen 5 V'luk sinyal, ona zarar vermeden doğrudan bir pine girebilir. GP26, GP27 ve GP28 analog pinleri dayanıklı değildir, bu yüzden 5 V'u onlardan uzak tutun. Çıkışlarını yine 3.3 V ile sürer.

Daha çok hız gereken ya da ultrasonik bir mesafe algılayıcısının yankısı gibi 5 V'luk algılayıcıları okuyan MicroPython ya da C projeleri için kullanın.
