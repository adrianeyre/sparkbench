<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX30102**, bir parmak ucuna kırmızı ve kızılötesi ışık tutar ve ne kadarının geri geldiğini ölçer. Her kalp atışı parmağa biraz daha kan iter, bu da biraz daha ışık emer, bu yüzden okuma nabzınızla uyumlu olarak düşer.

Bir kartla I2C üzerinden 0x57 adresinde konuşur ve okumalarını 32 örneklik bir kuyrukta tutar. Bir program kızılötesi okumalarda kalp atışını bulur ve kanın ne kadar oksijen taşıdığını gösteren SpO₂'yi tahmin etmek için kırmızıyı kızılötesiyle karşılaştırır.

Nabız oksimetrelerinde, kalp atış hızı ölçerlerde ve fitness aletlerinde kullanılır. Simüle edilmiş bir parmak asla gerçek bir tıbbi cihazın yerini tutmaz.
