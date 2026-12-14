## title

Geregelte Spannung

## summary

Ein 7805-Regler macht aus einer groben Versorgung stabile 5 V.

## overview

Eine Batterie liefert keine stabile Spannung. Sie sackt langsam ab, während sie sich leert. Auch ein Steckernetzteil kann schwanken. Viele Schaltungen brauchen die ganze Zeit dieselbe Spannung.

Ein **Spannungsregler** löst das. Der 7805 nimmt eine höhere Spannung auf und gibt stabile 5 V ab, solange die Eingangsspannung etwas über 5 V bleibt.

Das hat einen Preis. Der Regler hält die überschüssige Spannung nur zurück. Er verwandelt den Überschuss in Wärme. Das nennt man **Verlustleistung**. Je größer der Abstand zwischen Eingang und Ausgang, desto mehr Wärme.

Der Regler braucht außerdem eine **Dropout-Spannung**. Der Eingang muss etwas höher als der Ausgang sein, sonst sackt auch der Ausgang ab.

## components

- **Gleichspannungsquelle**: zunächst 9 V. Du kannst sie ändern.
- **Kondensator**: 100 µF am Eingang. Er glättet plötzliche Änderungen.
- **7805-Regler**: drei Pins. Der Eingang, die Masse und ein stabiler 5-V-Ausgang.
- **Kleiner Kondensator**: 100 nF am Ausgang. Er hält den Ausgang ruhig.
- **Widerstand**: 330 Ω, damit die LED sicher bleibt.
- **LED**: grün. Sie ist die Last.

## circuit

Drücke **Start**. Die grüne LED leuchtet mit stabilen 5 V.

Wähle die Quelle aus und ändere ihre **Spannung**. Bei 12 V sieht die LED genau gleich aus. Der Regler kommt damit klar.

Senke sie jetzt auf 5 V. Die LED wird dunkler. Der Eingang ist zu niedrig, damit der Regler 5 V halten kann. Das ist der Dropout.

## maths

An der LED liegen etwa 2 V. Der Rest liegt am Widerstand:

$$ I = (5 − 2) / 330 ≈ 9 mA $$

Gerade fließen {{ I(led-resistor) }}. Der Regler vernichtet die überschüssige Spannung. Er verschwendet:

$$ P = (Vin − 5) × I $$

Bei {{ supply.voltage }} am Eingang sind das etwa {{ (supply.voltage - 5) * I(led-resistor) : W }}. Nur {{ 5 * I(led-resistor) : W }} kommen bei der Last an.

## deeper:dropout

Ein 7805 braucht am Eingang etwa 2 V mehr, als er abgibt. Also braucht ein 7805 mindestens 7 V am Eingang. Ein **Low-Dropout-Regler** braucht nur wenige Zehntel Volt mehr. Darum nimmt man sie mit Batterien: Sie arbeiten weiter, während sich die Batterie leert, und verschwenden weniger.
