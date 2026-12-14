<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AD8232 kalp monitörü**, kalbin elektrik sinyalini, yani EKG'yi (elektrokardiyogram) ölçen küçük kırmızı bir karttır. Cilde yapışan ve 3.5 mm soketine bağlanan üç ped, voltun binde birkaçı kadar küçük bir sinyal yakalar; AD8232 çipi bunu güçlendirip süzer ve OUTPUT pininde bir çizgiye dönüştürür.

Bu çizgi her atışın şeklini gösterir: küçük bir P dalgası, uzun ve sivri R tepesi ve yuvarlak bir T dalgası. OUTPUT'u saniyede birkaç yüz kez analogRead ile okuyun ya da Seri Çizici'de izleyin. Bir ped çıkınca LO+ ve LO− yüksek olur, böylece bir Program gevşek bir pedi düz bir çizgiden ayırt edebilir. SDN'yi düşük çekmek onu uyutur. 3.3 V ile çalışır.

Yalnızca öğrenmek içindir, tıbbi kullanım için değildir.
