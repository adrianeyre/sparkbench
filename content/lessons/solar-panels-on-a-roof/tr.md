## title

Çatıda güneş panelleri

## summary

Çatıdaki bir panel, evin lambalarını yakan bir invertörü besler. Panel, lambaların kullandığından fazla güç vermelidir.

## overview

Çatıdaki güneş panelleri güneşe bakar. Her biri tam güneşte yaklaşık 300 W’a kadar verir. **İnvertör**, onların doğru akımını ev için şebeke elektriğine çevirir.

İnvertör kusursuz değildir. Gücün bir kısmını ısı olarak kaybeder ve kendi çalışması için de biraz kullanır. Bu yüzden paneller, lambaların ve diğer her şeyin kullandığından fazlasını vermelidir.

Güneş bir bulutun arkasına girince paneller daha az verir. Gerçek evler şebekeye de bağlıdır ve şebeke aradaki farkı kapatır.

## components

- **Güneş paneli**: tam güneşte 300 W.
- **İnvertör**: yaklaşık % 90 verimli ve kendisi 10 W kullanır.
- **İki lamba**: mutfakta 100 W’lık, koridorda 60 W’lık bir lamba.

## circuit

**Çalıştır** düğmesine bas. İki lamba da yanar. Gerilimini ve akımını görmek için güneş panelini seç.

**Güneş ışığı** değerini yavaşça aşağı kaydır. Önce lambalar yanmaya devam eder. Panel artık yeterli güç veremeyince gerilimi düşer ve invertör kapanır.

## maths

Lambalar {{ kitchen.wattage + hall.wattage : W }} kullanır. İnvertör 10 W ekler ve % 90 verimlidir, bu yüzden panelin vermesi gereken:

$$ P_panel = (P_lamps + 10) / 0.9 = {{ (kitchen.wattage + hall.wattage + 10) / 0.9 : W }} $$

Simülatör panelden çıkan {{ P(panel) }} ölçer.

## deeper:mppt

Bir panel en büyük gücünü tek bir gerilimde verir, burada yaklaşık 31 V: maksimum güç noktası. Gerçek invertörler, ışık değiştikçe o noktayı bulmak için giriş gerilimini sürekli kaydırır. Buna MPPT, maksimum güç noktası izleme denir. Çatı panelleri genellikle onlu ya da daha uzun diziler halinde bağlanır, bu yüzden invertör birkaç yüz volt görür.
