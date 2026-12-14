<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł 4 przekaźników** ma cztery przekaźniki, każdy z własnym wejściem. Pozwala płytce przełączać lampy, pompy i inne obciążenia.

Połącz VCC z 5 V, GND z GND, a IN1 do IN4 z pinami płytki. Wejścia są aktywne stanem niskim: ustaw pin na LOW, a jego przekaźnik kliknie i się włączy. Zaświeci się też jego czerwona dioda LED.

Każdy przekaźnik ma trzy zaciski śrubowe. COM jest połączony z NC, gdy przekaźnik jest wyłączony, a z NO, gdy jest włączony.

Wejścia idą przez transoptory. Zworka JD-VCC łączy zasilanie przekaźników z VCC. Zdejmij ją i zasilaj JD-VCC z osobnego 5 V, żeby oddzielić przekaźniki od płytki.
