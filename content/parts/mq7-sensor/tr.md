<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MQ-7** modülü, **karbonmonoksiti (CO)** koklayan bir gaz sensörü taşır. Ağ kapağın içinde bir kalay dioksit boncuğu birkaç yüz dereceye ısıtılır; havada ne kadar çok gaz varsa direnci o kadar düşer. Yaklaşık 20 ile 2000 ppm arasını algılar.

Modülün dört pini vardır: **VCC** (5 V), **GND**, **AO** ve **DO**. **AO**, sensörle seri bir yük direnci üzerindeki gerilimdir, bu yüzden gaz arttıkça yükselir: `analogRead` ile oku. **DO**, AO mavi düğmeyle ayarlanan seviyeyi geçtiğinde düşer; program olmadan basit bir alarm sağlar.

Isıtıcı yaklaşık 150 mA çeker, bir kartın 3,3 V pini için fazladır ve ısınması yaklaşık 30 s sürer: o zamana kadar AO yüksek okur. Gerçek MQ-7'nin ısıtıcısını 5 V ile 1,4 V arasında döngüye sokması gerekir; bu modül, çoğu hobi modülünün kullanıldığı gibi onu sürekli açık tutar. Bir kazanın ya da ısıtıcının yanında karbonmonoksit uyarısı için kullan, bir evdeki tek alarm olarak asla.
