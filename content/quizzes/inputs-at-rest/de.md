## title

Was liest jeder Eingang in Ruhe?

## summary

Tastaturen und Eingangsmodule ziehen eine Leitung in eine Richtung, wenn sie gedrückt werden. Sage, was jeder in Ruhe liest.

## question:keypad-1x4-rest

Eine 1×4-Tastatur hat ihren COM-Draht auf −. Taste 1 hat einen 10-kΩ-Pull-up an einer 5-V-Versorgung. Keine Taste ist gedrückt. Wie groß ist die Spannung an K1?

## explain:keypad-1x4-rest

Ist keine Taste gedrückt, verbindet nichts K1 mit −. Der Pull-up hält ihn auf 5 V. Eine gedrückte Taste würde ihn auf 0 V ziehen.

## question:keypad-4x4-rest

Eine 4×4-Tastatur hat Zeile 1 durch einen 10-kΩ-Widerstand auf 5 V hochgezogen. Spalte 1 liegt auf −. Keine Taste ist gedrückt. Wie groß ist die Spannung an R1?

## explain:keypad-4x4-rest

Jede Taste ist ein Schalter zwischen einer Zeile und einer Spalte. Ist keine gedrückt, ist Zeile 1 nicht mit Spalte 1 verbunden. Der Pull-up hält R1 auf 5 V.

## question:keypad-3x4-rest

Eine 3×4-Tastatur hat Zeile 2 durch einen 10-kΩ-Widerstand auf 5 V hochgezogen. Spalte 3 liegt auf −. Keine Taste ist gedrückt. Wie groß ist die Spannung an R2?

## explain:keypad-3x4-rest

Eine Taste verbindet ihre Zeile nur dann mit ihrer Spalte, solange sie gedrückt ist. In Ruhe hält der Pull-up R2 auf 5 V. Das Drücken der Taste 6 würde ihn auf 0 V ziehen.

## question:nav-rest

Ein 5-Wege-Schalter hat COM auf −. Sein UP-Pin hat einen 10-kΩ-Pull-up an 5 V. Niemand drückt ihn. Wie groß ist die Spannung an UP?

## explain:nav-rest

Das Drücken von UP verbindet seinen Pin mit COM, der auf 0 V liegt. Niemand drückt, also hält der Pull-up den Pin auf 5 V.

## question:joystick-centre

Ein Joystick-Modul hängt an einer 5-V-Versorgung, mit dem Stick in der Mitte. Wie groß ist die Spannung an VRx?

## explain:joystick-centre

Jede Achse ist ein Potentiometer, mit dem Stick am Schleifer. In der Mitte steht der Schleifer auf halber Strecke, also beträgt VRx die Hälfte von 5 V: 2,5 V.

## question:ad-keypad-rest

Eine AD-Tastatur hängt an einer 5-V-Versorgung. Keine Taste ist gedrückt. Wie groß ist die Spannung an OUT?

## explain:ad-keypad-rest

OUT wird über 2 kΩ zur Versorgung hochgezogen. Ist keine Taste gedrückt, zieht nichts ihn herunter, also liegt OUT bei 5 V. Jede Taste würde ihn auf eine eigene niedrigere Spannung ziehen.

## question:encoder-rest

Ein Drehgeber hängt an einer 5-V-Versorgung. Sein Knopf steht still. Wie groß ist die Spannung an seinem CLK-Pin?

## explain:encoder-rest

Der Drehgeber hat einen 10-kΩ-Pull-up an CLK. Solange der Knopf stillsteht, zieht nichts CLK herunter, also liest er 5 V.
