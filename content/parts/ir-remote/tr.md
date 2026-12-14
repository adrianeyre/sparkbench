<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**IR kumanda**, 21 tuşlu küçük bir el kumandasıdır. İçindeki bir düğme pil onu besler ve ucundaki bir kızılötesi LED ışığı gönderir. Tezgâh'ta breadboard'un yanında durur, bağlanacak bir şeyi yoktur.

Çalıştır sırasında bir tuşu basılı tutun, kumanda o tuşun **IR mesajını** NEC kodunda gönderir. Mesaj, kumandanın **Adres** Ayarını (değiştirmediğiniz sürece 0) ve tuşun komutunu taşır. Basılı tutmaya devam ederseniz bırakana kadar her 108 ms'de kısa bir tekrar kodu gönderir. Örtülü olmayan her IR alıcı onu duyar.

Tuşlara tıklayabilir ya da dokunabilir, ya da kumanda seçiliyken klavyeyi kullanabilirsiniz. Rakamlar 0'dan 9'a kadardır, diğer tuşların harfleri vardır: kısayolunu görmek için bir tuşun üzerine gelin.

Her tuş, yaygın bir set kumandasıyla aynı olan kendi komut numarasını gönderir. Power 0x45, Mode 0x46 ve Mute 0x47'dir. Ses kısma 0x44, Up 0x40 ve Ses açma 0x43'tür. Sol 0x07, OK 0x15 ve Sağ 0x09'dur. Aşağı 0x19 ve Back 0x0D'dir. Rakamlar 0 = 0x16, 1 = 0x0C, 2 = 0x18, 3 = 0x5E, 4 = 0x08, 5 = 0x1C, 6 = 0x5A, 7 = 0x42, 8 = 0x52 ve 9 = 0x4A'dır.

Bir lambada renk seçmek, bir robotu yönlendirmek ya da bir ekrandaki menüde gezinmek için kullanın.
