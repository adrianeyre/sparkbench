## title

PTC ucina prąd

## summary

Termistor PTC robi odwrotnie niż NTC: jego rezystancja rośnie, gdy się nagrzewa. Użyj go do ochrony diody LED.

## complete

Twoja ochrona działa. Zimny PTC ma tylko 1 kΩ, więc dioda LED pobiera około 5 mA. Gdy PTC nagrzeje się do 100 °C, jego rezystancja rośnie do ponad 5 kΩ, a prąd spada do około 1 mA. Tak PTC chroni obwód: więcej ciepła to mniej prądu, więc znów stygnie.

## step:add-ptc

Dodaj **termistor PTC**. Jedna nóżka idzie przy czerwonym przewodzie, a druga przy rezystorze 470 Ω. Naciśnij **Uruchom**. Jest zimny, więc dioda LED świeci.

## step:heat-it

Zaznacz PTC i podnieś **Temperatura** do 100 °C. Jego rezystancja rośnie, więc prąd diody LED spada poniżej 2 mA.

## tip:heat-it

Zaznacz termistor PTC, a potem przesuń **Temperatura** w górę, gdy Obwód działa.

## hint:needs-ptc

Przeciągnij **termistor PTC** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:ptc-not-in-loop

PTC, rezystor i dioda LED muszą tworzyć jedną pętlę od czerwonego przewodu do czarnego.

## hint:led-glow

Prąd diody LED nie jest jeszcze właściwy.

## hint:led-dim

Dioda LED jest przyciemniona lub ciemna. Sprawdź, czy PTC jest w pętli i nie jest Przewodem.

## hint:led-weak

Prąd diody LED nie jest jeszcze dość niski.

## hint:ptc-still-cool

Prąd jest nadal duży. Zaznacz PTC i podnieś **Temperatura** do 100 °C.

## deeper:ptc-fuse

Wiele elementów PTC to bezpieczniki polimerowe. Zbyt duży prąd je nagrzewa, ich rezystancja skacze, a prąd spada do strużki. Gdy usterka zniknie, a element ostygnie, znów działa. Symulowany tu PTC rośnie z 1 kΩ przy 25 °C do około 5 kΩ przy 100 °C.
