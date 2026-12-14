## title

Stabilizowane zasilanie

## summary

Stabilizator 7805 zamienia surowe zasilanie w równe 5 V.

## overview

Bateria nie daje stałego napięcia. Wolno opada, gdy się wyczerpuje. Zasilacz wtyczkowy też może falować. Wiele obwodów potrzebuje przez cały czas tego samego napięcia.

Naprawia to **stabilizator napięcia**. 7805 przyjmuje wyższe napięcie i daje równe 5 V, o ile napięcie wejściowe jest trochę wyższe niż 5 V.

Jest tu jednak cena. Stabilizator tylko wstrzymuje nadmiar napięcia. Zamienia ten nadmiar w ciepło. Nazywa się to **traconą mocą**. Im większa różnica między wejściem a wyjściem, tym więcej ciepła.

Stabilizator potrzebuje też **napięcia różnicowego** (dropout). Wejście musi być trochę wyższe niż wyjście, bo inaczej wyjście też opada.

## components

- **Zasilacz DC**: na początek 9 V. Możesz go zmienić.
- **Kondensator**: 100 µF na wejściu. Wygładza nagłe zmiany.
- **Stabilizator 7805**: trzy piny. Wejście, masa i równe 5 V na wyjściu.
- **Mały kondensator**: 100 nF na wyjściu. Uspokaja wyjście.
- **Rezystor**: 330 Ω, żeby dioda LED była bezpieczna.
- **Dioda LED**: zielona. To obciążenie.

## circuit

Naciśnij **Uruchom**. Zielona dioda LED świeci z równych 5 V.

Zaznacz zasilacz i zmień jego **Napięcie**. Przy 12 V dioda wygląda tak samo. Stabilizator sobie radzi.

Teraz zmniejsz je do 5 V. Dioda przygasa. Napięcie wejściowe jest za niskie, żeby stabilizator utrzymał 5 V. To jest dropout.

## maths

Na diodzie LED jest około 2 V. Reszta jest na rezystorze:

$$ I = (5 − 2) / 330 ≈ 9 mA $$

Teraz płynie {{ I(led-resistor) }}. Stabilizator zrzuca nadmiar napięcia. Traci:

$$ P = (Vin − 5) × I $$

Przy {{ supply.voltage }} na wejściu to około {{ (supply.voltage - 5) * I(led-resistor) : W }}. Tylko {{ 5 * I(led-resistor) : W }} dociera do obciążenia.

## deeper:dropout

7805 potrzebuje na wejściu około 2 V więcej, niż daje na wyjściu. Dlatego 7805 potrzebuje co najmniej 7 V na wejściu. Stabilizator **low-dropout** potrzebuje tylko kilku dziesiątych wolta więcej. Dlatego używa się ich z bateriami: działają dalej, gdy bateria się wyczerpuje, i tracą mniej.
