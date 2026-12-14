## title

Große Lasten schalten

## summary

Ein kleines Signal steuert ein Relais, und das Relais schaltet eine getrennte Last.

## overview

Ein Pin oder ein Taster kann nur wenig Strom liefern. Eine Lampe, ein Motor oder eine Heizung braucht viel mehr. Deshalb nehmen wir einen **Schalter, den ein anderer Stromkreis steuert**.

Es gibt zwei Hauptwege.

- Ein **Transistor** hat keine beweglichen Teile. Er ist schnell und klein. Aber er lässt den Strom nur in eine Richtung durch, und an ihm fällt etwas Spannung ab.
- Ein **Relais** ist eine Spule, die einen Metallkontakt anzieht. Innen steckt ein echter Schalter. Er hält die Last vom Signal getrennt. Er ist langsamer, und er klackt.

Hier schaltet ein Transistor die Spule des Relais. Die Kontakte des Relais schalten dann die Lichter. So arbeiten beide Ideen zusammen.

## components

- **Gleichspannungsquelle**: 5 V.
- **Taster**: das kleine Signal.
- **Basiswiderstand**: 4,7 kΩ.
- **NPN-Transistor**: schaltet die Relaisspule.
- **Relais**: die Spule zieht einen Kontakt um. COM ist der mittlere Kontakt. NC ist in Ruhe geschlossen. NO schließt, wenn die Spule an ist.
- **Freilaufdiode**: parallel zur Spule, um den Spannungsstoß aufzufangen.
- **Zwei LEDs**: rot an NC und grün an NO. Jede hat einen 330-Ω-Widerstand.

## circuit

Drücke **Start**. Das Relais ist in Ruhe, also leuchtet das rote Licht.

Halte den Taster gedrückt. Der Transistor schaltet ein, die Spule bekommt Strom und der Kontakt wechselt. Rot geht aus und Grün leuchtet.

Lass los. Das Relais fällt zurück und Rot kommt wieder. Vielleicht siehst du, wie die Diode den Stoß auffängt.

## maths

Der Taster muss nur den Basisstrom tragen:

$$ I_B = (V − 0.7) / R_B $$

Das sind etwa {{ (supply.voltage - 0.7) / base-resistor.resistance : A }}. Die Spule braucht viel mehr, etwa 70 mA. Der Transistor gleicht den Unterschied aus.

Die Kontakte des Relais vertragen bis zu 10 A. Ein kleiner Druck schaltet also eine Last, die viele Male größer ist, als der Taster tragen könnte. Der Laststromkreis hat außerdem seinen eigenen Weg, getrennt von der Spule.

## deeper:thyristor

Ein **Thyristor** ist ein Schalter, der einrastet. Ein kleiner Impuls schaltet ihn ein, und er bleibt an, bis der Strom aufhört. Man nimmt ihn für große Lasten, zum Beispiel in Dimmern für das Stromnetz. Dieser Simulator hat noch keinen Thyristor, deshalb übernimmt hier ein Relais oder ein Transistor die Aufgabe.
