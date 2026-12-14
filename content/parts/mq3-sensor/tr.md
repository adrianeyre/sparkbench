<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MQ-3** modülü, **alkol buharını** koklayan bir gaz sensörü taşır. Ağ kapağın içinde bir kalay dioksit boncuğu birkaç yüz dereceye ısıtılır; havada ne kadar çok gaz varsa direnci o kadar düşer. Havada yaklaşık 0,05 ile 10 mg/L alkolü algılar.

Modülün dört pini vardır: **VCC** (5 V), **GND**, **AO** ve **DO**. **AO**, sensörle seri bir yük direnci üzerindeki gerilimdir, bu yüzden gaz arttıkça yükselir: `analogRead` ile oku. **DO**, AO mavi düğmeyle ayarlanan seviyeyi geçtiğinde düşer; program olmadan basit bir alarm sağlar.

Isıtıcı yaklaşık 150 mA çeker, bir kartın 3,3 V pini için fazladır ve ısınması yaklaşık 10 s sürer: o zamana kadar AO yüksek okur. Nefes alkol test cihazları aynı sensörü, bilinen örneklere karşı bir kalibrasyonla kullanır. Alkolmetre projeleri için ve dökülen içkiyi algılamak için kullan.
