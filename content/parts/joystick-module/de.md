<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Joystick-Modul** ist ein Daumenhebel auf einer kleinen Platine. Unter dem Hebel sitzen zwei 10-kΩ-Potentiometer. Eines ist für links und rechts, an VRx. Das andere ist für unten und oben, an VRy.

Steht der Hebel in der Mitte, liegt jeder Ausgang bei der halben Versorgung, analogRead liefert also etwa 512. Drückst du ihn ganz durch, geht der Wert gegen 0 oder gegen 1023.

Drücke den Hebel nach unten, um SW mit GND zu verbinden. SW hat keinen Pull-up, nutze also INPUT_PULLUP.

Ziehe auf der Werkbank während eines Starts am Hebel. Lässt du los, federt er in die Mitte zurück.
