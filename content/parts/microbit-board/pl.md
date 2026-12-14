<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Płytka typu micro:bit** to płytka 3,3 V zrobiona do nauki. Z przodu ma 25 czerwonych diod LED w siatce 5 × 5 i dwa przyciski, A i B. W środku są akcelerometr, który czuje przechył i potrząsanie, kompas i czujnik temperatury. Podczas Uruchomienia ustawiasz przechył, potrząsanie, kierunek kompasu i temperaturę w panelu **Czujniki i przyciski**.

Jej piny to złote pola wzdłuż dolnej krawędzi. Duże pierścienie, 0, 1, 2, 3V i GND, łatwo podłączyć; małe pola to pozostałe piny. Leży na Stanowisku obok płytki stykowej. Trzymaj 5 V z dala od jej pinów.

Programujesz ją w MicroPythonie: zacznij od `from microbit import *`, a potem `display.show(Image.HEART)`, `button_a.is_pressed()` albo `accelerometer.get_x()`.
