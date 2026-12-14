## title

Mantık çipi arızaları

## summary

Sayıcılar, flip-floplar, tamponlar ve optokuplörlerin her birinde bir hata var. Bul onu.

## question:counter-clear-high

Saat yanıp sönüyor ama sayıcının LED'leri hiç değişmiyor. Hangi kablo yanlış?

## hint:counter-clear-high

Bir sayıcının sıfırlama girişi saymak için düşük kalmalı.

## explain:counter-clear-high

Fazladan kablo sayıcının sıfırlama girişini yüksek tutuyor. Sıfırlamada tutulan bir sayıcı sayamaz: çıkışları düşük kalır.

## question:counter-unpowered

Saat yanıp sönüyor ama sayıcının LED'leri sönük kalıyor. Hangi kablo yanlış?

## hint:counter-unpowered

14. pin çipin + beslemesidir.

## explain:counter-unpowered

14. pine giden kablo bir sütun kaymış, bu yüzden sayıcının gücü yok.

## question:flip-flop-no-feedback

Flip-flop LED'ini saat hızının yarısında yanıp söndürmeli. LED sönük kalıyor. Hangi kablo sorun?

## hint:flip-flop-no-feedback

Q̄ çıkışı D girişine geri beslenir.

## explain:flip-flop-no-feedback

D'den (2. pin) çıkan kablo sırasının dışında. D'de hiçbir şey olmayınca flip-flop durum değiştirmez.

## question:flip-flop-ground-wrong

Sarı saat yanıp sönüyor ama flip-flopun LED'i sönük kalıyor. Hangi kablo yanlış?

## hint:flip-flop-ground-wrong

7. pin çipin − beslemesidir.

## explain:flip-flop-ground-wrong

7. pinden çıkan kablo + rayına gidiyor. İki besleme pini de +'da, bu yüzden flip-flopun gücü yok.

## question:schmitt-nand-disabled

Bu Schmitt NAND yanıp söneni LED'ini yanıp söndürmeli. LED sönük kalıyor. Hangi parça yanlış ayarlı?

## hint:schmitt-nand-disabled

Anahtar kapıyı etkinleştirir.

## explain:schmitt-nand-disabled

Etkinleştirme anahtarı kapalı. Bir giriş düşükken NAND çıkışı yüksek kalır, bu yüzden saat çalışmaz.

## question:buffer-unpowered

Sensör aydınlık okuyor ama tamponun LED'i sönük kalıyor. Hangi kablo yanlış?

## hint:buffer-unpowered

1. pin bu çipin + beslemesidir.

## explain:buffer-unpowered

1. pine giden kablo bir sütun kaymış, bu yüzden tamponun gücü yok.

## question:buffer-led-backwards

Bir 74HC4050 tamponunun çıkışı yüksek ama LED'i sönük kalıyor. Sorun ne?

## hint:buffer-led-backwards

LED'in hangi yöne baktığını kontrol et.

## explain:buffer-led-backwards

LED ters yönde, bu yüzden akım geçmiyor.

## question:opto-input-open

Anahtar açık ama optokuplörün LED'i sönük kalıyor. Hangi kablo sorun?

## hint:opto-input-open

Çipin içindeki LED'in − ucuna dönen bir yola ihtiyacı var.

## explain:opto-input-open

Çipin katodundan (2. pin) − ucuna giden kablo sırasının dışında. İçteki LED'in dönüş yolu yok, bu yüzden hiç yanmaz ve hiçbir şey aradaki boşluğu geçmez.

## question:opto-weak-input

Anahtar açık ama bu 4N35'in çıkış LED'i neredeyse sönük. Hangi parçanın değeri yanlış?

## hint:opto-weak-input

Giriş direncinin değerini oku.

## explain:opto-weak-input

Giriş direnci 1 MΩ, bu yüzden çipin içindeki LED'den yalnızca birkaç µA akıyor. Aradaki boşluğu neredeyse hiç ışık geçmiyor.
