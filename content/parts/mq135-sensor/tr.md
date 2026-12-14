<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MQ-135** modülü, **amonyak, benzen, duman ve karbondioksiti (CO2)** koklayan bir gaz sensörü taşır. Ağ kapağın içinde bir kalay dioksit boncuğu birkaç yüz dereceye ısıtılır; havada ne kadar çok gaz varsa direnci o kadar düşer. Yaklaşık 10 ile 1000 ppm amonyağı algılar ve temiz hava yaklaşık 400 ppm CO2 gibi okunur.

Modülün dört pini vardır: **VCC** (5 V), **GND**, **AO** ve **DO**. **AO**, sensörle seri bir yük direnci üzerindeki gerilimdir, bu yüzden gaz arttıkça yükselir: `analogRead` ile oku. **DO**, AO mavi düğmeyle ayarlanan seviyeyi geçtiğinde düşer; program olmadan basit bir alarm sağlar.

Isıtıcı yaklaşık 150 mA çeker, bir kartın 3,3 V pini için fazladır ve ısınması yaklaşık 20 s sürer: o zamana kadar AO yüksek okur. MQ135 kütüphanesi okumayı bir CO2 tahminine çevirir: dışarıdaki temiz hava yaklaşık 400 ppm'dir ve yaklaşık 1000 ppm'in üstünde bir oda havasız gelir. Bir odanın ne zaman temiz havaya ihtiyaç duyduğunu anlamak için kullan.
