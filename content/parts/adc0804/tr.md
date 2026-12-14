<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADC0804**, 8 bitlik bir analogdan dijitale dönüştürücüdür (ADC). VIN(+) ile VIN(−) arasındaki voltajı 0 ile 255 arasında bir sayıya çevirir ve sekiz bitin hepsini aynı anda DB0'dan DB7'ye kadar pinlerine koyar. Buna paralel çıkış denir: veri yolu yoktur, yalnızca sekiz kablo vardır.

5 V ile çalışan 20 pinli bir çiptir. Üç kontrol hattı kartla konuşur. **WR** üzerindeki bir darbe okumayı başlatır, iş bitince **INTR** LOW olur ve **RD**'yi LOW çekmek sayıyı veri pinlerine koyar. Bunların hiçbiri için **CS** LOW olmalıdır. VREF/2 tam aralığı ayarlar: açık bırakılırsa VCC'nin yarısında durur, böylece 5 V 255 olarak okunur. Saati CLK R ve CLK IN üzerindeki bir direnç ve kondansatörden gelir; bir okuma yaklaşık 100 µs sürer.

Bir dönüştürücünün sonucunu nasıl teslim ettiğini gösterir. WR, INTR'ye; CS ve RD toprağa bağlıyken kendi kendine çalışır ve veri pinlerindeki LED'ler voltaj yükseldikçe sayar. Çıkışları 5 V'a kadar çıkar; bu, 3.3 V'luk bir kart için fazladır.
