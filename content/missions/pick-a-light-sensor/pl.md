## title

Wybierz czujnik światła

## summary

Fotorezystor (LDR) przepuszcza tym więcej prądu, im jaśniejsze jest światło. Użyj dowolnego LDR, żeby dioda LED świeciła w dzień.

## complete

Twój LDR działa jak włącznik światła. W ciemności ma bardzo dużą rezystancję, więc do diody LED prawie nie dociera prąd. W jasnym świetle jego rezystancja spada do kilkuset omów i dioda LED świeci. GL5516 i GL5539 robią to samo, ale GL5539 zaczyna od wyższej rezystancji.

## step:add-ldr

Dodaj **LDR**. Dowolny się nada: **Czujnik światła (LDR)**, **Fotorezystor (GL5516)** albo **Fotorezystor (GL5539)**. Jedna nóżka idzie przy czerwonym przewodzie, a druga przy rezystorze 330 Ω. Naciśnij **Uruchom**, potem zaznacz LDR i ustaw jego **Natężenie światła** na 1 lx, jakby była noc. Dioda LED pozostaje ciemna.

## step:shine-light

Teraz jest dzień. Zaznacz LDR i zwiększ jego **Natężenie światła** do 1000 lx. Dioda LED świeci.

## tip:shine-light

Zaznacz LDR, a potem przesuwaj **Natężenie światła** w górę, gdy Obwód działa.

## hint:needs-ldr

Przeciągnij **LDR** z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:ldr-not-in-loop

LDR, rezystor i dioda LED muszą tworzyć jedną pętlę od czerwonego przewodu do czarnego. Umieść jedną nóżkę LDR przy czerwonym przewodzie, a drugą przy rezystorze.

## hint:led-dark

Dioda LED świeci, a powinna być ciemna. Zaznacz LDR i ustaw **Natężenie światła** na 1 lx.

## hint:too-bright

Dioda LED świeci, a powinna być ciemna. Zaznacz LDR i ustaw **Natężenie światła** na 1 lx.

## hint:led-lit

Prąd diody LED nie jest jeszcze właściwy.

## hint:still-dark

Dioda LED nadal jest ciemna. Zaznacz LDR i zwiększ **Natężenie światła**, gdy Obwód działa.

## deeper:ldr-curve

LDR to kawałek materiału, którego rezystancja spada, gdy więcej światła uwalnia więcej nośników ładunku. Spadek jest stromy: dziesięć razy więcej światła zmniejsza rezystancję mniej więcej trzy do czterech razy. GL5516 ma około 7 kΩ przy 10 lx. GL5539 ma około 50 kΩ przy 10 lx, więc potrzebuje więcej światła, zanim dioda LED zaświeci.
