## title

Ev için jeneratör

## summary

Uzun bir elektrik kesintisinde bir jeneratör evi besleyebilir. Aktarma anahtarı bunu güvenli tutar.

## overview

**Jeneratörün**, bir mıknatısın içinde bobin döndüren bir motoru vardır ve böylece şebeke elektriği üretir.

Bir jeneratörü asla doğrudan evin tesisatına takmamalısın. Şebeke geri gelirse ikisi birbiriyle çekişir. Daha kötüsü, jeneratör sokaktaki şebeke kablolarına gerilim verebilir; orada çalışan insanlar olabilir.

Bu yüzden evde bir **aktarma anahtarı** bulunur. Bir konumda evi şebekeye bağlar. Diğerinde jeneratöre. Asla ikisine birden.

## components

- **Şebeke**: kapalı. Elektrik kesintisi var.
- **Jeneratör**: çalışıyor.
- **Aktarma anahtarı**: **Şebeke** konumunda.
- **Lamba**: evin ışığı.

## circuit

**Çalıştır** düğmesine bas. Şebeke kapalı, bu yüzden ev karanlık.

Aktarma anahtarını seç ve **Konum** değerini **Jeneratör** yap. Lamba jeneratörden yanar.

Şebeke geri gelince anahtarı yeniden **Şebeke** konumuna al. Orta konum, **Kapalı**, evi hiçbirine bağlamaz.

## maths

Lamba {{ lamp.wattage : W }} kullanır. Bir jeneratör, evde aynı anda çalışan her şeyin toplam gücünü en az karşılamalıdır:

$$ P_total = P_lamp + P_fridge + P_kettle $$

2 kW’lık küçük bir jeneratör ışıkları ve buzdolabını çalıştırabilir, ama elektrikli şofbeni çalıştıramaz.

## deeper:break-before-make

Aktarma anahtarı "önce ayır, sonra bağla" türündendir: bir tarafı kapatmadan önce diğerini açar, böylece şebeke ile jeneratör bir an bile birbirine bağlanmaz. Hem fazı hem nötrü aktarır. Otomatik transfer şalteri aynı işi kendi yapar: şebeke kesilince jeneratörü çalıştırır, şebeke geri gelince geri geçer.
