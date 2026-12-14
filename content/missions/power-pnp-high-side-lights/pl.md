## title

Światła po stronie + z tranzystorem PNP mocy

## summary

Tranzystor PNP mocy włącza odbiorniki od strony +. Użyj jednego, żeby zapalić dwie diody LED naraz.

## complete

Twoje światła działają. Baza jest trzymana wysoko, więc zaczynają wyłączone. Przycisk ściąga bazę w dół, a tranzystor PNP mocy pozwala płynąć prądowi od + do obu diod LED. TIP32C, TIP42C albo BD140 – każdy zrobiłby tę robotę.

## step:add-pnp

Dodaj **tranzystor PNP mocy**. **TIP32C** to dobry początek. **TIP42C** albo **BD140** też się nadadzą. Jego emiter (E) idzie do czerwonego przewodu. Jego baza (B) idzie między dwa rezystory 4,7 kΩ. Jego kolektor (C) idzie tam, gdzie spotykają się dwa rezystory 470 Ω. Naciśnij **Uruchom**. Diody LED pozostają wyłączone.

## step:add-button

Dodaj **przycisk** od dolnego rezystora 4,7 kΩ do czarnego przewodu. Naciśnij **Uruchom** i przytrzymaj go za pomocą **Wciśnij i przytrzymaj**. Obie diody LED się zapalają.

## hint:needs-pnp

Przeciągnij tranzystor PNP mocy z szuflady **Części**. TIP32C to dobry wybór.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:emitter-not-to-plus

Emiter (E) tranzystora PNP idzie do +. Włóż go w kolumnę czerwonego przewodu.

## hint:base-not-to-divider

Baza (B) musi dzielić kolumnę z punktem między dwoma rezystorami 4,7 kΩ.

## hint:collector-not-to-leds

Kolektor (C) musi dzielić kolumnę z rezystorami 470 Ω diod LED.

## hint:led-on-too-soon

Diody LED świecą, zanim naciśnięto przycisk. Sprawdź nóżki: emiter do +, baza do rezystorów.

## hint:needs-button

Przeciągnij przycisk z szuflady **Części**.

## hint:led-current

Prąd diod LED nie jest jeszcze właściwy.

## hint:led-off

Diody LED nie świecą. Przytrzymaj przycisk za pomocą **Wciśnij i przytrzymaj**.

## deeper:complementary

Tranzystor NPN mocy i tranzystor PNP mocy to **para komplementarna**: TIP31C i TIP32C, TIP41C i TIP42C, BD139 i BD140. Jeden włącza po stronie −, a drugi po stronie +. Połącz je razem, a obwód może wypychać prąd na zewnątrz i ściągać go z powrotem.
