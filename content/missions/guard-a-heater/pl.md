## title

Zabezpiecz grzejnik wyłącznikiem nadprądowym

## summary

Wstaw wyłącznik nadprądowy (MCB) w przewód fazowy grzejnika, z prądem znamionowym, który pasuje.

## complete

Wyłącznik niesie cały prąd 8,7 A grzejnika. Jego prąd znamionowy jest wyższy, więc zostaje włączony. Gdyby prąd kiedyś znacznie przekroczył wartość znamionową, wyłącznik by zadziałał. Nigdy nie pracuj na prawdziwej sieci: to jest symulacja.

## step:wire-the-mcb

Dodaj **wyłącznik nadprądowy**. Połącz L zasilania z jego zaciskiem **in**, a jego zacisk **out** z L grzejnika.

## step:pick-a-rating

Zaznacz wyłącznik i sprawdź, czy jego prąd znamionowy wynosi co najmniej 10 A. Grzejnik pobiera około 8,7 A. Naciśnij **Uruchom**.

## tip:wire-the-mcb

Wyłącznik idzie w przewód fazowy, przed grzejnikiem.

## tip:pick-a-rating

Zmień ustawienie prądu znamionowego wyłącznika, jeśli trzeba, a potem naciśnij Uruchom.

## hint:mcb-in

Połącz L zasilania z zaciskiem in wyłącznika.

## hint:mcb-out

Połącz zacisk out wyłącznika z L grzejnika.

## hint:rating-low

Prąd znamionowy jest za mały dla grzejnika. Ustaw wyłącznik na 10 A lub więcej.

## hint:heater-cold

Grzejnik nie pobiera swojego prądu. Czy obwód pracuje?

## deeper:mcb-curve

Wyłącznik nie zadziała w chwili, gdy przekroczy prąd znamionowy. Trochę powyżej potrzebuje wielu sekund, by się nagrzać i zadziałać. Duże zwarcie wyzwala go natychmiast. Dzięki temu grzejnik włącza się bez problemu, a przewód i tak nie ma szansy się rozgrzać.
