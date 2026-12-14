<!-- Mission 111. Words only: the circuit and checks are in pi-and-mega-robot.json. -->

## title

Ein Pi-und-Mega-Roboter: Gehirn und Muskel

## summary

Lass einen Pi-ähnlichen Computer entscheiden und eine Platine im Mega-Stil handeln: Serielle Befehle vom Pi bringen zwei Motoren zum Drehen.

## complete

Das Gehirn denkt, und der Muskel bewegt sich. Viele Roboter teilen sich die Arbeit so auf: Ein Computer entscheidet, und eine Mikrocontroller-Platine treibt die Motoren an.

## step:add-driver

Zwei Boards warten auf der Werkbank. Der **Pi-ähnliche Computer** ist das Gehirn: Sein Python-Programm schickt den Buchstaben F (vorwärts) und dann S (Stopp). Die **Platine im Mega-Stil** ist der Muskel: Ihr Programm macht aus jedem Buchstaben Motorbewegungen. Wähle beide nacheinander aus, um sie zu lesen.

Motoren brauchen mehr Strom, als ein Pin eines Boards liefern kann. Füge deshalb einen **Motortreiber im L298N-Stil** und eine **Batterie** für die Motoren hinzu. Verbinde das **+** der Batterie mit **12V** am Treiber, ihr **−** mit **GND** am Treiber, und verbinde diesen **GND** mit **GND** am Mega.

## step:control-wires

Jetzt die Steuerdrähte. Verbinde **D8** am Mega mit **IN1** am Treiber, **D9** mit **IN2**, **D10** mit **IN3** und **D11** mit **IN4**.

## step:add-motors

Füge zwei **Gleichstrommotoren** hinzu, einen für jedes Rad. Verbinde den linken Motor mit **OUT1** und **OUT2** am Treiber und den rechten Motor mit **OUT3** und **OUT4**.

## step:usb-link

Zum Schluss verbindest du das Gehirn mit dem Muskel. Ein Draht vom **USB**-Pin am Pi zum **USB**-Pin am Mega ist eine USB-Verbindung: Er überträgt die Befehle und versorgt den Mega auch mit Strom. Hier treffen sich beide Drähte in einer Spalte der Steckplatine.

## step:run-it

Drücke **Start**. Der Pi fährt hoch und schickt dann F: Beide Motoren drehen sich. Zwei Sekunden später schickt er S, und sie halten an. Öffne am Mega den Bereich **Serieller Monitor**, um zu sehen, wie jeder Befehl ankommt.

## tip:run-it

Drücke **Start**, warte, bis der Pi hochgefahren ist, und beobachte die Motoren.

## hint:driver-not-powered

Verbinde das **+** der Batterie mit **12V** am Treiber und das **−** der Batterie mit **GND** am Treiber.

## hint:no-common-ground

Verbinde **GND** am Treiber mit einem **GND**-Pin der Platine im Mega-Stil, damit sich beide über 0 V einig sind.

## hint:control-not-wired

Verbinde **D8**, **D9**, **D10** und **D11** am Mega mit **IN1**, **IN2**, **IN3** und **IN4** am Treiber, in dieser Reihenfolge.

## hint:motors-not-wired

Jeder Motor kommt an zwei Ausgänge: der linke an **OUT1** und **OUT2**, der rechte an **OUT3** und **OUT4**. Das **+** des Motors kommt jeweils an den ersten des Paars.

## hint:boards-not-linked

Verbinde den **USB**-Pin am Pi mit dem **USB**-Pin am Mega, über dieselbe Spalte der Steckplatine oder mit einem Draht.

## hint:no-commands

Beim Mega ist noch kein Befehl angekommen. Lass es laufen: Der Pi braucht einen Moment zum Hochfahren. Prüfe, ob die USB-Verbindung die beiden **USB**-Pins verbindet.

## hint:motors-still

Der Befehl ist angekommen, aber die Motoren haben sich nicht gedreht. Prüfe, ob die Batterie den Treiber erreicht und ob die Steuerdrähte an IN1 bis IN4 gehen.

## deeper:why-two

Ein Computer wie der Pi kann gut entscheiden: Er kann große Programme ausführen, mit einer Kamera sehen oder mit dem Internet reden. Aber er hält manchmal kurz an, um andere Aufgaben zu erledigen. Eine Mikrocontroller-Platine erledigt eine kleine Aufgabe, immer pünktlich. Also entscheidet der Pi, und der Mega hält die Motoren in Bewegung.

## deeper:h-bridge

Jede Hälfte des Treibers ist eine H-Brücke: vier Schalter rund um einen Motor. IN1 auf HIGH und IN2 auf LOW drehen ihn in eine Richtung. Tausch sie, und er dreht sich andersherum. Beide auf LOW, und er hält an.
