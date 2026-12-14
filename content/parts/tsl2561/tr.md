<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TSL2561**, ışığın insanlara ne kadar parlak göründüğünün birimi olan lüks cinsinden ölçen bir ışık algılayıcısıdır. İçinde iki fotodiyot vardır: biri görünür ve kızılötesi ışığı, diğeri yalnızca kızılötesini görür. Birini diğerinden çıkarmak gözün gördüğü ışığı bırakır, bu yüzden güneş ışığında, ampullerde ve LED'lerde aynı şekilde doğru okur.

Küçük kartın altı pini vardır: VCC, GND, SCL, SDA, ADDR ve INT. Regülatörü yoktur, bu yüzden **3.3 V** ister: 5 V ona zarar verir. ADDR, I2C adresini seçer: GND'ye bağlıyken 0x29, açık bırakılınca 0x39 ve VCC'ye bağlıyken 0x49'dur, böylece üç taneye kadar tek bir veri yolunu paylaşabilir. Işık, kartın ayarladığı bir aralığın dışına çıkınca INT düşük olur.

Işık ölçerler, alacakaranlıkta yanan lambalar ve karanlıkta kısılan ekranlar için uygundur.
