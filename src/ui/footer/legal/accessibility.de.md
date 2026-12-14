# Erklärung zur Barrierefreiheit

_Zuletzt geprüft: Dezember 2026_

## Stand der Vereinbarkeit

Sparkbench ist so gebaut, dass es die **Web Content Accessibility Guidelines (WCAG) 2.2 auf Stufe AA** erfüllt.

## Was wir getan haben

- **Tastaturbedienung**: Jedes Bedienelement, Menü und jeder Dialog funktioniert allein mit der Tastatur, mit einem deutlichen Fokusrahmen, der nie von anderen Inhalten verdeckt wird. Ein Link „Zur Werkbank springen“ steht am Anfang jeder Seite.
- **Die 3D-Werkbank**: Du kannst Bauteile mit der Tastatur platzieren, auswählen, verschieben und verdrahten, und die Teile der Schaltung sind neben der Werkbank aufgelistet; nichts hängt von einer Maus oder vom Ziehen ab. Eine Schaltplanansicht zeigt dieselbe Schaltung in 2D.
- **Screenreader**: Jede Seite hat einen eigenen Titel, eine Hauptüberschrift und benannte Bereiche; jedes Bedienelement hat einen Namen, und Änderungen wie Simulationsergebnisse, Fehler und gespeicherte Arbeit werden angesagt, sobald sie passieren.
- **Farbe und Kontrast**: Text hat mindestens 4,5:1 Kontrast zum Hintergrund, Bedienelemente, Symbole und Fokusrahmen mindestens 3:1, im hellen wie im dunklen Design. Nichts wird allein durch Farbe vermittelt.
- **Designs**: Sparkbench folgt der Hell-/Dunkel-Einstellung deines Geräts und berücksichtigt die Kontrastdesigns von Windows.
- **Bewegung**: Animationen sind kurz und werden abgeschaltet, wenn dein Gerät reduzierte Bewegung wünscht.
- **Zoom und Umbruch**: Seiten brechen auf schmalen Bildschirmen und bei 400 % Zoom sinnvoll um, und der Textabstand lässt sich ändern, ohne dass Inhalte verloren gehen.
- **Zielgrößen**: Jedes Bedienelement ist mindestens 24 × 24 Pixel groß, auf Touchscreens mindestens 44 × 44.
- **Sprachen**: Die Sprache der Seite ist für Screenreader angegeben und folgt deiner Wahl zwischen Englisch, Walisisch, Dänisch, Deutsch, Spanisch, Französisch, Indonesisch, Italienisch, Norwegisch (Bokmål), Niederländisch, Polnisch, Portugiesisch (Brasilien), Schwedisch und Türkisch.
- **Automatisch geprüft**: Jeder Bereich und jeder Dialog wird von den End-to-End-Tests mit der Prüf-Engine axe-core gegen WCAG 2.2 A und AA geprüft, im hellen und dunklen Design, und die Tastaturbedienung wird in einem echten Browser getestet.

## Bekannte Einschränkungen

- Die 3D-Werkbank braucht einen Browser mit WebGPU oder WebGL 2. Ohne diese zeigt die Werkbank einen Hinweis, und Lektionen, Quizze und Bibliothek funktionieren weiterhin.
- Die 3D-Szene selbst ist für Screenreader ein Bild: Was darin ist, wird stattdessen aus der Bauteilliste, dem Eigenschaftenbereich und dem Schaltplan vorgelesen.

## Rückmeldung

Wenn etwas schwer zu bedienen ist, [eröffne bitte ein Issue auf GitHub](https://github.com/adrianeyre/sparkbench/issues) und beschreibe, was du tun wolltest, mit welchem Browser und welcher assistiven Technologie. Wir antworten möglichst innerhalb von 5 Werktagen.
