## title

Znajdź usterkę płytki

## summary

Każda płytka zapala diodę LED ze swojego pinu 3,3 V lub 5 V. Znajdź, co jest nie tak.

## question:uno-led-backwards

Płytka w stylu Uno zasila diodę LED z pinu 5V. Dioda LED pozostaje ciemna. Dlaczego?

## hint:uno-led-backwards

Sprawdź, jak jest obrócona dioda LED.

## explain:uno-led-backwards

Dioda LED przepuszcza prąd tylko w jedną stronę. Jej długa nóżka (anoda) musi być zwrócona do pinu 5V. Obróć ją, a zaświeci.

## question:pico-w-loose-resistor

Płytka w stylu Pico W zasila diodę LED z pinu 3V3. Dioda LED pozostaje ciemna. Co jest nie tak?

## hint:pico-w-loose-resistor

Zobacz, dokąd prowadzą nóżki rezystora.

## explain:pico-w-loose-resistor

Jedna nóżka rezystora jest w kolumnie sama, więc niczego nie łączy. Przy przerwie w obwodzie prąd nie płynie. Wciśnij nóżkę do tej samej kolumny co przewód z pinu 3V3.

## question:esp32-s3-tiny-resistor

Płytka w stylu ESP32-S3 zasila zieloną diodę LED z pinu 3V3 przez malutki rezystor. Co się dzieje źle?

## hint:esp32-s3-tiny-resistor

Ile rezystancji ma dioda LED, żeby ograniczyć swój prąd?

## explain:esp32-s3-tiny-resistor

Rezystor 1 Ω prawie nie ogranicza prądu. Dioda LED bierze znacznie więcej, niż wytrzyma, i się przepala. Kilkaset omów trzyma ją w bezpiecznych granicach.

## question:nodemcu-led-short

Płytka w stylu NodeMCU zasila diodę LED z pinu 3V3. Dioda LED pozostaje ciemna. Co jest nie tak?

## hint:nodemcu-led-short

Spójrz na nóżki diody LED.

## explain:nodemcu-led-short

Krótka nóżka diody LED jest w kolumnie sama, więc niczego nie łączy i obwód jest przerwany. Wciśnij ją do tej samej kolumny co przewód GND płytki.
