<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AMG8833** (Grid-EYE), 64 pikselli bir termal kameradır: minicik bir merceğin arkasında 8 × 8'lik bir kızılötesi termometre ızgarası. İnsanların, evcil hayvanların, kupaların ve kaloriferlerin ısısını 0 ile 80 °C arasında, saniyede on resim olarak, karanlıkta bile görür.

VIN, GND, SCL ve SDA'nın yanı sıra INT (bir piksel ayarlanmış bir düzeyi geçince alarm) ve AD0 pinleri olan bir kart üzerindedir. AD0 yüksekken (kart onu öyle bırakır) I2C adresi 0x69'da yanıt verir; 0x68 için AD0'ı toprağa bağlayın. Her piksel çeyrek derece adımlarla okunur; çipin kendi termistörü kartın sıcaklığını verir.

Küçük bir ekranda ısı resimleri, insan sayaçları ve sıcak şeyleri bulmak için uygundur.
