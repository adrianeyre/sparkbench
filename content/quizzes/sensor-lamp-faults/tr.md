## title

Sensörlü lamba arızaları

## summary

Her sensör beklemede bir LED yakar. Tek bir hata bunu durdurmuş. Her devredeki hatayı bul.

## question:ldr-lamp-backwards

GL5516 oda ışığında akım geçiriyor ama LED karanlık kalıyor. Sorun ne?

## hint:ldr-lamp-backwards

LED'in hangi yöne baktığını kontrol et.

## explain:ldr-lamp-backwards

LED ters takılmış, bu yüzden akımı engelliyor.

## question:ldr-lamp-huge-resistor

LED görülemeyecek kadar sönük. Hangi parçanın değeri yanlış?

## hint:ldr-lamp-huge-resistor

Direncin değerini oku.

## explain:ldr-lamp-huge-resistor

Direnç 10 MΩ, çok büyük. LDR oda ışığındayken yaklaşık 330 Ω, LED'in yanmasını sağlar.

## question:ntc-loose

LED karanlık kalıyor. Hangi parça yanlış yerde?

## hint:ntc-loose

Termistörün iki bacağını da kontrol et.

## explain:ntc-loose

Termistörün bir bacağı kendi satırında, bu yüzden döngü kopuk.

## question:heat-led-backwards

Isı anahtarı modülü serin bir odada OUT'u düşük tutuyor, bu yüzden LED yanmalı. Karanlık kalıyor. Sorun ne?

## hint:heat-led-backwards

LED'in hangi yöne baktığını kontrol et.

## explain:heat-led-backwards

LED ters takılmış, bu yüzden akımı engelliyor.

## question:gas-ground-loose

Temiz havada gaz sensörü modülü OUT'u düşük tutuyor, bu yüzden LED yanmalı. Karanlık kalıyor. Sorun ne?

## hint:gas-ground-loose

Modülün GND pinini kontrol et.

## explain:gas-ground-loose

Modülün GND pini kendi satırında. OUT'un toprağa yolu yok, bu yüzden LED'den akım geçmiyor.

## question:water-out-loose

Kuru padlerle su sensörü modülü OUT'u düşük tutuyor, bu yüzden LED yanmalı. Karanlık kalıyor. Sorun ne?

## hint:water-out-loose

Modülün OUT pinini LED'e kadar takip et.

## explain:water-out-loose

Modülün OUT pini kendi satırında. Hiçbir şeye bağlı değil, bu yüzden LED'e akım ulaşmıyor.
