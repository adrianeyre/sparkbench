<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Der **TXS0108**-Pegelwandler verbindet zwei Logikspannungen auf acht Leitungen gleichzeitig, in beide Richtungen, ohne Richtungs-Pin. Die A-Seite läuft mit der niedrigeren Spannung, von 1,2 bis 3,6 V an VA; die B-Seite mit der höheren, von 1,65 bis 5,5 V an VB. Ein HIGH an A1 kommt als HIGH mit der Spannung von VB an B1 heraus, und ein 5-V-HIGH an B1 kommt an A1 mit höchstens VA heraus.

Er sitzt auf einer kleinen Platine mit zwei Reihen: VA, A1 bis A8 und OE in der einen, VB, B1 bis B8 und GND in der anderen. OE muss HIGH sein (leg es an VA), damit die Kanäle arbeiten; bei LOW schweben beide Seiten. VA muss immer die niedrigere Versorgung sein.

Jeder Kanal leitet Signale durch einen Schalter mit schwachen Pull-ups, deshalb eignet er sich für Logikeingänge, etwa den Ausgang eines 5-V-Sensors an einer 3,3-V-Platine, aber nicht für LEDs oder andere Lasten, die Strom brauchen.
