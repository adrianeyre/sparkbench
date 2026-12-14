## title

Işık kontrolü arızaları

## summary

Bir dimmer, bir PIR anahtarı ve bir zaman ayarlı anahtar birer lambayı kontrol ediyor. Tek hatayı bul.

## question:dimmer-down

Dimmer doğru bağlanmış ama lamba sönük. Sorun ne?

## hint:dimmer-down

Dimmer'in Ayarlar'ına bak.

## explain:dimmer-down

Dimmer'in düzeyi %0, bu yüzden hiç güç geçirmiyor. Lambayı yakmak için yükselt.

## question:dimmer-no-live

Dimmer hangi düzeyde olursa olsun lamba sönük. Hangi Kablo yanlış?

## hint:dimmer-no-live

Dimmer'in L terminalini beslemeye kadar takip et.

## explain:dimmer-no-live

Dimmer'in L'si beslemenin nötrüne bağlı, bu yüzden kesecek bir fazı yok. Onu beslemenin L'sine bağla.

## question:dimmer-bypassed

Dimmer'in lamba devresi güç verilir verilmez kısa devre oluyor. Hangi Kablo orada olmamalı?

## hint:dimmer-bypassed

Dimmer'in Lout terminaline bak.

## explain:dimmer-bypassed

Fazladan bir Kablo dimmer'in Lout'unu beslemenin nötrüne bağlıyor. Dimmer ona faz veriyor ve akım çok büyük. Kabloyu kaldır.

## question:pir-override-short

Bir hareket sensörlü anahtar ve bir el anahtarı ikisi de sundurma lambasını besliyor. Besleme kısa devre. Hangi Kablo yanlış?

## hint:pir-override-short

El anahtarının L1 terminalini takip et.

## explain:pir-override-short

El anahtarının L1'i lambaya değil, beslemenin nötrüne gidiyor. Anahtar açıkken fazı nötre bağlıyor. Onu lambanın L'sine bağla.

## question:timer-override-dark

Bir zaman ayarlı anahtar ve bir el anahtarı ikisi de bir merdiven lambasını besliyor. Lamba sönük. Hangi Kablo yanlış?

## hint:timer-override-dark

El anahtarının COM terminalini beslemeye kadar takip et.

## explain:timer-override-dark

El anahtarının COM'u beslemenin nötrüne gidiyor, bu yüzden lambaya geçirecek fazı yok. Onu beslemenin L'sine bağla.
