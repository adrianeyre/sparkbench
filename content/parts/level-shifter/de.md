<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Pegelwandler** lässt 5-V-Logik und 3,3-V-Logik sicher miteinander reden. Dieser hat vier Kanäle, und Signale können in beide Richtungen laufen.

Er ist eine kleine Platine mit einer Niederspannungsseite (LV) und einer Hochspannungsseite (HV). Verbinde LV mit 3,3 V, HV mit 5 V und Masse mit beiden. Jeder Kanal nutzt einen Transistor mit einem Pull-up-Widerstand auf jeder Seite, sodass jede Seite bei ihrer eigenen Versorgung ruht.

Nutze ihn immer, wenn ein 5-V-Board und ein 3,3-V-Board Signale teilen müssen, damit 5 V nie die 3,3-V-Pins erreichen.
