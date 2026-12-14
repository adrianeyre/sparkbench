<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SIM800L**, bir kart üzerindeki küçük bir 2G cep telefonudur. Bir Program ona seri port üzerinden **AT komutları** gönderir (örneğin SMS göndermek için `AT+CMGS`) ve o da **SMS** gönderip okuyabilir, **arama** yapabilir ve web istekleri için **GPRS** kullanabilir. Burada SMS'ler ve aramalar **sanal telefona**, web istekleri de **sanal ağa** gider; hiçbir zaman gerçek bir ağ kullanılmaz.

Zor olan kısım güçtür. VCC'nin bir Li-ion hücre ya da düşürücü (buck) dönüştürücü gibi bir kaynaktan **3.4–4.4 V** alması ve her yayın yaptığında **2 A'lik ani akımlar** verebilmesi gerekir. Bir kartın 3.3 V pini bunu yapamaz, bu yüzden gerilim düşer ve modül **brownout** yaşayıp yeniden başlar. **5 V ona zarar verir.** Ani akımlara yardımcı olmak için VCC ile GND arasına büyük bir kondansatör (yaklaşık 1000 µF) koyun.

RXD ve TXD'si **2.8 V** mantık kullanır: 3.3 V'luk bir kartın Pinleri ona uyar; 5 V'luk bir karttan TX'i bir gerilim bölücüyle düşürün. Sinyali zayıflatmak için **Mobil sinyal** Uyarısını kullanın; 0'da ağı bulamaz. Size SMS atan alarmlar, uzaktan anahtarlar ve Wi-Fi'den uzaktaki takip cihazları için uygundur.
