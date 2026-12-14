## title

Usterki lampek z czujnikami

## summary

Każdy czujnik zapala w spoczynku diodę LED. Jeden błąd to powstrzymał. Znajdź błąd w każdym obwodzie.

## question:ldr-lamp-backwards

GL5516 przepuszcza prąd w świetle pokoju, ale dioda LED pozostaje ciemna. Co jest nie tak?

## hint:ldr-lamp-backwards

Sprawdź, w którą stronę zwrócona jest dioda LED.

## explain:ldr-lamp-backwards

Dioda LED jest włożona odwrotnie, więc blokuje prąd.

## question:ldr-lamp-huge-resistor

Dioda LED jest zbyt słaba, by ją zobaczyć. Która część ma złą wartość?

## hint:ldr-lamp-huge-resistor

Odczytaj wartość rezystora.

## explain:ldr-lamp-huge-resistor

Rezystor ma 10 MΩ, o wiele za dużo. Około 330 Ω pozwala diodzie LED świecić, gdy fotorezystor jest w świetle pokoju.

## question:ntc-loose

Dioda LED pozostaje ciemna. Która część jest w złym miejscu?

## hint:ntc-loose

Sprawdź obie nóżki termistora.

## explain:ntc-loose

Jedna nóżka termistora stoi we własnym rzędzie, więc pętla jest przerwana.

## question:heat-led-backwards

Moduł termostatu trzyma OUT w stanie niskim w chłodnym pokoju, więc dioda LED powinna świecić. Pozostaje ciemna. Co jest nie tak?

## hint:heat-led-backwards

Sprawdź, w którą stronę zwrócona jest dioda LED.

## explain:heat-led-backwards

Dioda LED jest włożona odwrotnie, więc blokuje prąd.

## question:gas-ground-loose

W czystym powietrzu moduł czujnika gazu trzyma OUT w stanie niskim, więc dioda LED powinna świecić. Pozostaje ciemna. Co jest nie tak?

## hint:gas-ground-loose

Sprawdź pin GND modułu.

## explain:gas-ground-loose

Pin GND modułu stoi we własnym rzędzie. OUT nie ma drogi do masy, więc przez diodę LED nie płynie prąd.

## question:water-out-loose

Przy suchych płytkach moduł czujnika wody trzyma OUT w stanie niskim, więc dioda LED powinna świecić. Pozostaje ciemna. Co jest nie tak?

## hint:water-out-loose

Podążaj za pinem OUT modułu aż do diody LED.

## explain:water-out-loose

Pin OUT modułu stoi we własnym rzędzie. Nic go z niczym nie łączy, więc żaden prąd nie dociera do diody LED.
