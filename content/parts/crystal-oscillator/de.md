<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Quarzoszillator-Modul** ist ein Quarz samt der Schaltung, die ihn schwingen lässt, eingeschlossen in einem Metallbecher mit vier Pins an den Ecken der Grundfläche eines Chips mit 14 Pins.

Gib ihm 5 V an VCC und 0 V an GND, und sein Pin OUT liefert eine Rechteckwelle mit seiner Frequenz. Kondensatoren oder Widerstände sind nicht nötig.

Verbinde OUT mit XTAL1 eines Mikrocontrollers, um ihn zu takten, oder mit einem Logikchip, der einen Takt braucht. Seine Einstellung **Frequenz** wählt 1 MHz bis 20 MHz.
