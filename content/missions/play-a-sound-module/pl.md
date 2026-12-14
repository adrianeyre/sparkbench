## title

Odtwórz moduł dźwiękowy

## summary

Moduł dźwiękowy gra sam, gdy ma zasilanie. Pozytywka, syrena albo dzwonek potrzebują tylko zasilania i przełącznika.

## complete

Moduł gra, dopóki przełącznik jest włączony. Te moduły mają melodię lub dźwięk wbudowane. VCC daje im zasilanie, GND zamyka obwód, a przełącznik je włącza i wyłącza. Wstaw syrenę, kurant zegara albo dzwonek telefonu, a Obwód zostaje taki sam.

## step:add-module

Dodaj **moduł dźwiękowy**. Dobrym początkiem jest **moduł pozytywki**. **Moduł tonu**, **moduł syreny**, **dzwonek elektryczny**, **dzwonek telefonu** albo **moduł kuranta** też się nadadzą. Jego nóżka GND idzie przy czarnym przewodzie. Nóżkę VCC zostaw na razie w osobnej kolumnie.

## step:add-switch

Dodaj **przełącznik dźwigienkowy** od czerwonego przewodu do nóżki VCC modułu. Naciśnij **Uruchom**. Zaznacz przełącznik i włącz go. Moduł zaczyna grać.

## hint:needs-module

Przeciągnij **moduł dźwiękowy**, na przykład moduł pozytywki, z szuflady **Części**.

## hint:short-circuit

Strony + i − są połączone bezpośrednio. Usuń Przewód, który je łączy.

## hint:module-ground

Nóżka GND modułu musi być w tej samej kolumnie co czarny przewód.

## hint:needs-switch

Przeciągnij **przełącznik dźwigienkowy** z szuflady **Części**.

## hint:switch-not-in-chain

Przełącznik idzie między czerwony przewód a nóżkę VCC modułu. Jedna nóżka przełącznika dzieli kolumnę z każdym z nich.

## hint:module-current

Moduł nie dostaje jeszcze właściwego prądu.

## hint:module-silent

Prąd nie płynie. Zaznacz przełącznik i włącz go.

## deeper:inside-the-module

Każdy moduł to maleńka płytka z własnym układem. Gra ten sam dźwięk, dopóki ma zasilanie. W środku obciążenie podobne do rezystora pobiera stały prąd. Przy 5 V moduł z obciążeniem 250 Ω pobiera około

$$ I = 5 V / 250 Ω = 20 mA $$

Wystarczy więc przełącznik i mała bateria.
