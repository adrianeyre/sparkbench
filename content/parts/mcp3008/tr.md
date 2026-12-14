<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MCP3008**, sekiz girişli bir analogdan dijitale dönüştürücüdür (ADC). CH0'dan CH7'ye kanallarından herhangi birindeki voltajı 0 ile 1023 arasında bir sayı olarak ölçer; 1023, VREF pinindeki voltajdır. Bu sayıyı SPI üzerinden bir karta gönderir. İki kanal, aralarındaki farkı ölçmek için bir çift olarak da okunabilir.

1. pin ucunda bir çentiği olan 16 pinli bir çiptir. Sekiz kanal bir kenar boyunca dizilir. Diğer kenar boyunca güç pinleri (VDD ve VREF, sonra AGND ve DGND) ve dört SPI pini vardır: CLK, DOUT, DIN ve CS. Bir okuma, CS LOW olduğunda ve DIN'e bir başlangıç biti geldiğinde başlar. Yanıt DOUT üzerinden, her saat darbesinde bir bit olarak geri gelir.

Analog girişi olmayan bir karta, örneğin Pi tarzı bilgisayara, sekiz analog giriş verir. Düğmeler, joystickler ve ışık ya da sıcaklık algılayıcıları için kullanın. 3.3 V'luk bir kart için onu 3.3 V ile besleyin, böylece DOUT hiçbir zaman kartın pinlerinin kaldırabileceğinin üstüne çıkmaz.
