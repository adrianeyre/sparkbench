<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LM35**, üç bacaklı bir TO-92 kılıfta bir sıcaklık sensörüdür. Çıkışı **VOUT**, **her Celsius derecesi için 10 mV**'tur: 25 °C'de 0,25 V ve 100 °C'de 1 V. Kalibrasyon yok, kütüphane yok: `analogRead` ile oku ve çarp.

Düz yüz sana bakarken bacaklar **+VS**, **VOUT** ve **GND**'dir. 4 ile 30 V arasında çalışır ve yalnızca yaklaşık 60 µA çeker, bu yüzden kendini neredeyse ısıtmaz. Bu basit biçimde bağlandığında yaklaşık 2 °C ile 150 °C arasını okur.

5 V'luk bir kartta 10 bitlik bir ADC'nin her adımı yaklaşık 0,5 °C'dir.
