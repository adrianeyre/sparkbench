<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DFPlayer Mini**, minik bir MP3 oynatıcıdır. Bir microSD karttaki numaralı parçaları çalar ve üzerinde 3 W'lık bir yükselteç vardır, bu yüzden küçük bir hoparlör doğrudan SPK_1 ve SPK_2'ye bağlanır. Bir kart onu 9600 baud seri hat üzerinden, "3. parçayı çal" ya da "ses 20" gibi 10 baytlık komutlarla kontrol eder. Oynatıcı yanıt verir, örneğin bir parça bittiğinde. Bir parça çalarken BUSY LOW'dur.

Burada kart, uygulamanın melodilerini 1, 2, 3 ve devamı numaralı parçalar olarak tutar ve bunlar hoparlörden kare dalga notaları olarak çalınır. Kart yokken bir Programın ne yaptığını görmek için Ayarlar'ında **microSD kart takılı** işaretini kaldır. IO_1 ve IO_2, kısaca GND'ye bağladığında önceki ve sonraki parçaya atlar.

3,2 V ile 5 V arasında çalışır. 5 V'luk bir kartla, kartın TX'inden oynatıcının RX'ine giden hatta 1 kΩ'luk bir direnç koy. O olmadan oynatıcı karttan gürültü alabilir, bunu da cızırtı olarak duyarsın.
