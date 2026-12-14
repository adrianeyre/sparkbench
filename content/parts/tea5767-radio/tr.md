<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TEA5767 modülü**, bir kartın **I2C** üzerinden **0x60** adresinde ayarladığı bir **FM radyodur**. Ayarlamak için Program, frekansı (bir PLL sayısı olarak) ve sessiz ile mono gibi ayarları içeren **5 bayt** yazar; işaret edilecek yazmaçlar yoktur. 5 baytı geri okumak, radyonun ayarlanıp ayarlanmadığını, **sinyal düzeyini** (0–15) ve istasyonun **stereo** olup olmadığını söyler.

Burada FM bandında, 87.5–108 MHz arasında birkaç sanal istasyon duyar. Birinin yakınına ayarlayın, düzey hemen yükselir; istasyonların arasında yalnızca zayıf bir parazit vardır. Bir arama, sonraki istasyonu kendi kendine bulur.

**3.3 V veya 5 V** ile çalışır; kulaklık yükselticisi ve anten soketi kartın üzerindedir. Masa radyoları ve ekranı ile ayar düğmeleri olan alıcılar için uygundur.
