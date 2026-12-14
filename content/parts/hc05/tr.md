<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**HC-05**, bir Bluetooth seri modülüdür. Bir kartın RXD pinine gönderdiği metin, eşleştiği modülün TXD pininden çıkar ve tersi de olur, 9600 baud hızında. Kart için sadece bir seri porttur.

İki HC-05, aynı eşleşme adına sahip olduklarında ve biri master, diğeri slave olduğunda eşleşir. Bir slave'in Ayarlar'ında **Sanal telefon** seçeneğini aç, bunun yerine sahte bir telefonla eşleşir. O telefonun metnini Ağ monitöründe okuyabilir ve yazabilirsin. Eşleşmişken STATE pini HIGH olur.

Güç alırken EN'i HIGH tutarsan bunun yerine 38400 baud hızında AT komut modunda başlar. O zaman adını ve rolünü değiştiren `AT`, `AT+NAME?` ve `AT+ROLE=1` gibi komutlara yanıt verir. Kart VCC'de 3,6 V ile 6 V alır ama RXD 3,3 V'luk bir girişidir. 5 V'luk bir karttan RXD'yi bir bölücüden (1 kΩ ve 2 kΩ) geçirerek besle.
