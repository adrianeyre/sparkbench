<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MPU6050**, altı eksenli bir hareket sensörüdür: yerçekiminin hangi yöne çektiğini ve dolayısıyla kartın ne kadar eğik olduğunu hisseden üç eksenli bir ivmeölçer ve ne kadar hızlı döndüğünü ölçen üç eksenli bir jiroskop. Bir sıcaklık sensörü de vardır ve hepsini I2C ile bir karta gönderir.

Sekiz pinli bir başlığı olan küçük mavi bir kart üzerindedir: VCC, GND, SCL, SDA, XDA, XCL, AD0 ve INT. Kartın kendi 3,3 V regülatörü ve pull-up dirençleri vardır, bu yüzden 3,3 V ya da 5 V ile çalışır. AD0'ı açık ya da düşük bırakırsan 0x68 adresinde yanıt verir; AD0'ı yükseğe bağlarsan 0x69 adresinde yanıt verir, böylece ikisi bir hattı paylaşabilir. Çipin karta haberi olduğunda, örneğin ani bir hareket, INT yükselir. XDA ve XCL, nadiren kullanacağın ikinci bir sensör içindir.

Çip uykuda uyanır: bir kütüphanenin begin() fonksiyonu onu uyandırır. İvmeölçeri varsayılan olarak ±2 g'ye, jiroskopu ±250 °/s'ye kadar okur. Dengede duran robotlar, su terazileri, hareket kontrolcüleri ve adım sayarlar için uygundur.
