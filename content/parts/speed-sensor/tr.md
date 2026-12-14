<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Bu **hız algılayıcısı**, 20 yarıklı bir enkoder tekerleği olan yarıklı bir optik algılayıcıdır. Kızılötesi bir LED yarığın karşısındaki bir fototransistöre ışık tutar ve bir LM393 karşılaştırıcısı bunu temiz bir dijital sinyale çevirir. Tekerlek döndükçe, bir kanat ışığı engellerken **OUT** yüksek, bir yarık ışığı geçirirken düşük olur.

Kartın üç pini vardır: VCC, GND ve OUT; 4.5 V ile 5.5 V arasında çalışır. Tekerlek **her turda 20 darbe** verir, bu yüzden onları sayan bir kart (en iyisi bir kesmeyle) hızı hesaplar: bir saniyedeki darbeler ÷ 20 × 60, dakikadaki devir sayısını verir.

Bir robotun tekerlek hızını ve mesafesini, fan hızını ölçmek ve takometreler için uygundur.
