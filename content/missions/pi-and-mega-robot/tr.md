<!-- Mission 111. Words only: the circuit and checks are in pi-and-mega-robot.json. -->

## title

Pi ve Mega'lı bir robot: beyin ve kas

## summary

Pi tarzı bir bilgisayar karar versin, Mega tarzı bir kart da harekete geçsin: Pi'den gelen seri komutlar iki motoru döndürür.

## complete

Beyin düşünür, kas hareket eder. Birçok robot işi böyle böler: bir bilgisayar karar verir, bir mikrodenetleyici kartı da motorları sürer.

## step:add-driver

Tezgâh'ta iki kart bekliyor. **Pi tarzı bilgisayar** beyindir: Python Programı önce F harfini (forward, ileri), sonra S harfini (stop, dur) gönderir. **Mega tarzı kart** kastır: Programı her harfi motor hareketlerine çevirir. Programlarını okumak için ikisini de tek tek seç.

Motorların, bir kart pininin verebileceğinden daha fazla akıma ihtiyacı var. Bu yüzden bir **L298N tarzı motor sürücü** ve motorlar için bir **pil** ekle. Pilin **+** ucunu sürücünün **12V** pinine, **−** ucunu sürücünün **GND** pinine bağla. Sonra bu **GND** pinini Mega'nın **GND** pinine bağla.

## step:control-wires

Şimdi kontrol kabloları. Mega'nın **D8** pinini sürücünün **IN1** pinine, **D9** pinini **IN2** pinine, **D10** pinini **IN3** pinine ve **D11** pinini **IN4** pinine bağla.

## step:add-motors

Her tekerlek için bir tane olmak üzere iki **DC motor** ekle. Sol motoru sürücünün **OUT1** ve **OUT2** pinlerine, sağ motoru da **OUT3** ve **OUT4** pinlerine bağla.

## step:usb-link

Son olarak beyni kasa bağla. Pi'nin **USB** pininden Mega'nın **USB** pinine giden bir kablo bir USB bağlantısıdır: komutları taşır ve Mega'ya güç de verir. Burada iki kablo da breadboard'un aynı sütununda buluşur.

## step:run-it

**Çalıştır**'a bas. Pi açılır, sonra F gönderir: iki motor da döner. İki saniye sonra S gönderir ve motorlar durur. Her komutun gelişini görmek için Mega'nın **Seri monitör** panelini aç.

## tip:run-it

**Çalıştır**'a bas, Pi'nin açılmasını bekle ve motorları izle.

## hint:driver-not-powered

Pilin **+** ucunu sürücünün **12V** pinine, pilin **−** ucunu da sürücünün **GND** pinine bağla.

## hint:no-common-ground

Sürücünün **GND** pinini Mega tarzı karttaki bir **GND** pinine bağla. Böylece ikisi de 0 V konusunda anlaşır.

## hint:control-not-wired

Mega'nın **D8**, **D9**, **D10** ve **D11** pinlerini sürücünün **IN1**, **IN2**, **IN3** ve **IN4** pinlerine bu sırayla bağla.

## hint:motors-not-wired

Her motor iki çıkışa bağlanır: sol motor **OUT1** ve **OUT2** pinlerine, sağ motor **OUT3** ve **OUT4** pinlerine. Motorun **+** ucu her çiftin ilkine gider.

## hint:boards-not-linked

Pi'nin **USB** pinini ve Mega'nın **USB** pinini aynı breadboard sütunu üzerinden ya da tek bir kabloyla bağla.

## hint:no-commands

Mega'ya henüz hiç komut ulaşmadı. Çalışmaya devam etsin: Pi'nin açılması biraz zaman alır. USB bağlantısının iki **USB** pinini birleştirdiğini kontrol et.

## hint:motors-still

Komut ulaştı ama motorlar dönmedi. Pilin sürücüye bağlı olduğunu ve kontrol kablolarının IN1'den IN4'e kadar olan pinlere gittiğini kontrol et.

## deeper:why-two

Pi gibi bir bilgisayar karar vermekte iyidir: büyük Programlar çalıştırabilir, bir kamerayla görebilir ya da internetle konuşabilir. Ama başka işler yapmak için bir an durabilir. Bir mikrodenetleyici kartı tek bir küçük işi her zaman tam zamanında yapar. Bu yüzden Pi karar verir, Mega da motorları hareket ettirmeye devam eder.

## deeper:h-bridge

Sürücünün her yarısı bir H köprüsüdür: bir motorun etrafında dört anahtar. IN1 yüksek ve IN2 düşük olursa motor bir yöne döner. Bunları değiştirirsen öbür yöne döner. İkisi de düşük olursa durur.
