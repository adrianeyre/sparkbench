## title

Napędzanie silnika

## summary

Tranzystor włącza i wyłącza silnik, a dioda łapie kopniak, gdy silnik się zatrzymuje.

## overview

Silnik potrzebuje dużo więcej prądu niż dioda LED. Mały przełącznik albo pin mikrokontrolera go nie udźwignie. Więc ciężką pracę wykonuje **tranzystor**. Mały prąd wpływający do jego bazy pozwala płynąć dużemu prądowi przez silnik.

Silnik to też cewka z drutu. Gdy odetniesz prąd, cewka odpycha. Powstaje krótki, wysoki szczyt napięcia. To jest **kopniak**. Może zepsuć tranzystor.

**Dioda zwrotna** to naprawia. Siedzi równolegle do silnika, zwrócona w złą stronę. Zwykle nic nie robi. Gdy przychodzi kopniak, daje prądowi bezpieczną drogę dookoła cewki.

## components

- **Pakiet baterii**: 4 ogniwa AA, około 6 V.
- **Przełącznik**: zastępuje przycisk albo pin mikrokontrolera. Na początku jest wyłączony.
- **Rezystor bazy**: 2,2 kΩ. Ogranicza prąd bazy.
- **Tranzystor Darlingtona**: TIP120. Włącza i wyłącza silnik.
- **Silnik DC**: odbiornik.
- **Dioda prostownicza**: dioda zwrotna, równolegle do silnika.

## circuit

Naciśnij **Uruchom**. Silnik stoi.

Zaznacz przełącznik i włącz **Włącz przełącznik**. Silnik rozkręca się. Trwa to chwilę, bo ma ciężar do poruszenia.

Wyłącz znowu. Silnik wybiega aż do zatrzymania. Dioda przejmuje kopniak, więc tranzystor jest bezpieczny.

## maths

Rezystor bazy ustala prąd bazy. Darlington potrzebuje około 1,4 V:

$$ I_B = (V − 1.4) / R_B $$

To około {{ (battery.voltage - 1.4) / base-resistor.resistance : A }}. Tranzystor zamienia to w dużo większy prąd silnika.

Kręcący się silnik sam wytwarza napięcie, czyli **napięcie wsteczne**. Działa ono przeciwko baterii. Dlatego pracujący silnik pobiera mniej prądu niż zablokowany. Teraz silnik pobiera {{ I(motor) }}, a jego moc to {{ P(motor) }}.

## deeper:speed

Aby zmienić prędkość silnika, włączaj i wyłączaj go bardzo szybko. To jest **PWM**. Jeśli jest włączony przez połowę czasu, silnik dostaje mniej więcej połowę mocy. Dioda jest tu jeszcze ważniejsza, bo kopniak pojawia się w każdym cyklu.
