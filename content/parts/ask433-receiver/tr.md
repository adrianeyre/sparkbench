<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**433 MHz alıcı**, 433 MHz radyo bağlantısının dinleyen yarısıdır. Aynı frekanstaki bir 433 MHz verici gönderdiğinde, alıcı onun darbelerini DATA pinine kopyalar; böylece alan kart, gönderen kartın yaptığı HIGH ve LOW'ların aynısını görür.

Dört pinli uzun yeşil bir karttır: VCC, DATA, DATA ve GND (iki DATA pini birbirine bağlıdır). 5 V gerekir: yaklaşık 4.5 V'un altında hiçbir şey duymaz. Pirinç çekirdekli yeşil bobini onu ayarlar ve LM358 çipi zayıf radyo sinyalini temiz mantık düzeylerine çevirir. ANT deliğine takılan 17 cm'lik bir kablo yardımcı olur.

Hiçbir şey gönderilmezken alıcı kazancını sonuna kadar açar ve DATA rastgele gürültüyle cızırdar. Bu yüzden bir Program RadioHead kütüphanesini (`RH_ASK`) kullanır: bir başlangıç desenini bekler, mesajı çözer ve toplamını kontrol eder, böylece gürültü göz ardı edilir. Gönderici ve alıcı, saniyede 2000 bit gibi aynı hızı kullanmalıdır. Kapı zilleri, uzaktan kumandalar ve algılayıcı işaretçileri için uygundur.
