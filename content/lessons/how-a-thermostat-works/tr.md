## title

Termostat nasıl çalışır

## summary

Termostat, ortam yeterince ısınınca ısıtıcıyı kapatır, soğuyunca yeniden açar.

## overview

Tek başına bir ısıtıcı giderek daha da ısınır. **Termostat** bunu önler. Sıcaklığı algılayan bir anahtardır.

İçinde bir **bimetal şerit** vardır: birbirine yapıştırılmış iki metal. Isınınca metallerden biri diğerinden daha çok genleşir, bu yüzden şerit bükülür. Yeterince bükülünce kontakları birbirinden ayırır ve ısıtıcı kapanır. Soğuyunca düzelir ve kontaklar yeniden kapanır.

Böylece ısıtıcı tık tık açılıp kapanır ve sıcaklık **ayar sıcaklığına** yakın kalır.

## components

- **Şebeke**: 230 V alternatif akım, kahverengi faz ve mavi nötr ile.
- **Termostat**: 60 °C’ye ayarlı. Rezistansın üzerinde durur, bu yüzden onun sıcaklığını algılar.
- **Isıtıcı rezistans**: 1000 W. Tek başına 100 °C’ye ulaşırdı.

## circuit

**Çalıştır** düğmesine bas ve ısıtıcı rezistansı seç. Sıcaklığın yükselişini izle.

60 °C civarında termostat açılır ve rezistans biraz soğur. Sonra kapanır ve rezistans yeniden ısınır. Kontaklarını görmek için termostatı seç.

**Ayar sıcaklığı** değerini 40 °C yap. Artık rezistans 40 °C civarında kalır.

## maths

Rezistans önce hızlı, sonra daha yavaş ısınır. Açık kalsaydı {{ heater.maxTemperature : °C }} değerine ulaşırdı. t süre sonra sıcaklığı:

$$ T = T_max − (T_max − 20) / e^(t / τ) $$

τ, rezistansın **ısınma süresidir**: {{ heater.warmUpTime : s }}. Termostat, ayar sıcaklığı artı anahtarlama aralığının yarısında açılır, eksi yarısında kapanır:

$$ T_open = {{ thermostat.setTemperature + thermostat.differential / 2 : °C }} $$

$$ T_close = {{ thermostat.setTemperature - thermostat.differential / 2 : °C }} $$

## deeper:hysteresis

İki anahtarlama noktası arasındaki farka **anahtarlama aralığı** ya da histerezis denir. O olmasa, kontaklar tam ayar sıcaklığında saniyede defalarca titreşir ve aşınırdı. Daha geniş bir aralık daha az tık ama daha büyük sıcaklık salınımı demektir. Oda termostatları yaklaşık 0,5 °C kullanır; bir fırınınki belki 10 °C.
