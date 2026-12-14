# Deklaracja dostępności

_Ostatnia weryfikacja: grudzień 2026_

## Stan zgodności

Sparkbench został zbudowany tak, aby spełniać **wytyczne dotyczące dostępności treści internetowych (WCAG) 2.2 na poziomie AA**.

## Co zrobiliśmy

- **Dostęp z klawiatury**: każdy element sterujący, menu i okno dialogowe działa wyłącznie z klawiatury, z wyraźnym obrysem fokusu, który nigdy nie jest ukryty za inną treścią. Każdą stronę zaczyna link „Przejdź do stanowiska”.
- **Stanowisko 3D**: elementy możesz umieszczać, zaznaczać, przesuwać i łączyć przewodami z klawiatury, a części obwodu są wymienione obok stanowiska, więc nic nie zależy od myszy ani przeciągania. Widok schematu pokazuje ten sam obwód w 2D.
- **Czytniki ekranu**: każda strona ma własny tytuł, jeden główny nagłówek i opisane obszary nawigacyjne; każdy element sterujący ma nazwę, a zmiany, takie jak wyniki symulacji, błędy i zapisana praca, są zapowiadane na bieżąco.
- **Kolor i kontrast**: tekst ma kontrast z tłem co najmniej 4,5:1, a elementy sterujące, ikony i obrysy fokusu co najmniej 3:1, zarówno w jasnym, jak i ciemnym motywie. Nic nie jest pokazywane wyłącznie kolorem.
- **Motywy**: Sparkbench podąża za jasnym lub ciemnym ustawieniem Twojego urządzenia i respektuje motywy kontrastowe Windows.
- **Ruch**: animacje są krótkie i wyłączane, gdy Twoje urządzenie prosi o ograniczenie ruchu.
- **Powiększenie i zawijanie**: strony zawijają się na wąskich ekranach i po powiększeniu do 400%, a odstępy w tekście można zmienić bez utraty treści.
- **Rozmiary celów**: każdy element sterujący ma co najmniej 24 na 24 piksele, a na ekranach dotykowych co najmniej 44 na 44.
- **Języki**: język strony jest ustawiony dla czytników ekranu i podąża za Twoim wyborem spośród angielskiego, niemieckiego, francuskiego, hiszpańskiego, portugalskiego (Brazylia), włoskiego, niderlandzkiego, polskiego, tureckiego, indonezyjskiego, szwedzkiego, duńskiego, norweskiego (bokmål) i walijskiego.
- **Sprawdzane automatycznie**: każda sekcja i okno dialogowe jest sprawdzane silnikiem dostępności axe-core względem WCAG 2.2 A i AA, w trybie jasnym i ciemnym, przez testy end-to-end, a obsługa z klawiatury jest sprawdzana w prawdziwej przeglądarce.

## Znane ograniczenia

- Stanowisko 3D wymaga przeglądarki z WebGPU lub WebGL 2. Bez niej stanowisko o tym informuje, a lekcje, quizy i biblioteka nadal działają.
- Sama scena 3D jest dla czytników ekranu obrazem: to, co się w niej znajduje, odczytywane jest zamiast tego z listy elementów, panelu właściwości i schematu.

## Opinie

Jeśli coś jest trudne w użyciu, [zgłoś problem na GitHubie](https://github.com/adrianeyre/sparkbench/issues), opisując, co próbujesz zrobić oraz z jaką przeglądarką i technologią wspomagającą. Staramy się odpowiadać w ciągu 5 dni roboczych.
