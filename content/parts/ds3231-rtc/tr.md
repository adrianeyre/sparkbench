<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS3231**, hassas bir gerçek zamanlı saattir. DS1307 gibi tarihi ve saati tutar ve I2C üzerinden 0x68 adresinde bir karta söyler; güç kapalıyken bir CR2032 düğme pil saymaya devam etmesini sağlar. Kristali çipin içindedir ve sıcaklık değiştikçe doğru tutulur, bu yüzden yılda yalnızca bir dakika kadar şaşar.

Ayrıca çeyrek derece hassasiyetle okunan bir termometresi ve iki alarmı vardır. Bir alarmın zamanı gelince INT/SQW pini, Program onu temizleyene kadar LOW olur; bu bir kartı uyandırabilir ya da bir buzzer'ı çalıştırabilir. Başka türlü ayarlanırsa aynı pin bunun yerine kare dalga verir. 32K pini sabit 32,768 kHz verir.

3,3 V ya da 5 V ile çalışır. Pili yoksa güç kesilince saati unutur ve bunu bildirir: bir Program saati yeniden ayarlayana kadar `lostPower()` doğrudur.

Hassas saatler, alarmlı saatler ve her okumaya zaman damgası vuran kaydediciler için uygundur.
