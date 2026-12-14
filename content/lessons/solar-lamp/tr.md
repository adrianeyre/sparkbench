## title

Güneş enerjili lamba

## summary

Güneş paneli güneş ışığını elektriğe çevirir. İnvertör de onu bir lamba için şebeke elektriğine çevirir.

## overview

**Güneş paneli** birçok **güneş hücresinden** oluşur. Her hücre ışığı yaklaşık yarım voltluk küçük bir doğru gerilime çevirir. Arka arkaya altmış tanesi yaklaşık 30 V verir.

Şebeke lambası doğru akım değil, alternatif akım ister. **İnvertör**, doğru akımı şebeke elektriğine çevirir.

Tam güneşte panel bol güç verir ve lamba yanar. Ama güneş batınca panel hiçbir şey vermez ve lamba söner. Güneş enerjisinin sorunu budur.

## components

- **Güneş paneli**: tam güneşte 100 W.
- **İnvertör**: doğru akım girer, şebeke elektriği çıkar. Çalışmak için en az 21,6 V ister.
- **Lamba**: 25 W.

## circuit

**Çalıştır** düğmesine bas. Tam güneşte invertör çalışır ve lamba yanar.

Güneş panelini seç ve **Güneş ışığı** değerini 0’a kaydır, sanki gece oluyormuş gibi. Panelin gerilimi düşer, invertör durur ve lamba söner.

## maths

Panelin gücü, gerilimi ile akımının çarpımıdır:

$$ P = V × I = {{ V(panel) * I(panel) : W }} $$

İnvertör gücün bir kısmını ısı olarak kaybeder, bu yüzden panel lambanın kullandığından fazlasını vermelidir.

## deeper:garden-lights

Bahçe için güneş enerjili lamba, gece sorununu bir pille çözer. Gündüz küçük panel pili şarj eder. Bir ışık sensörü havanın karardığını fark edince küçük bir devre bir LED yakar ve LED bütün gece pilden yanar. LED’ler yalnızca birkaç yüzde bir watt ister, bu yüzden minicik bir panel yeterlidir.
