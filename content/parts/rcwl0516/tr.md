<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**RCWL-0516**, mikrodalga radarlı bir hareket sensörüdür. Yaklaşık 3 GHz'de zayıf bir radyo sinyali yollar ve hareket eden bir kişinin yol açtığı minik frekans değişimini dinler. İnce duvarların, plastiğin ve ahşabın içinden görür, bu yüzden bir kutunun içine gizlenebilir.

Beş pinli uzun yeşil bir kart üzerindedir: 3V3, GND, OUT, VIN ve CDS. Onu VIN'den 4 ile 28 V ile besle; 3V3 pini küçük bir yük için kartın kendi 3,3 V'unu verir. Hareket gördüğünde OUT 3,3 V'ta yükselir ve hareket durduktan sonra yaklaşık 2 s daha yüksek kalır. Algılamayı kapatmak için CDS'yi düşüğe çek; oraya takılan bir ışık sensörü gün ışığında bunu yapar.

Yaklaşık 7 m'ye ulaşır ve hareketin ne kadar uzakta olduğunu söyleyemez. Gizli hareket sensörleri, otomatik ışıklar ve alarmlar için uygundur.
