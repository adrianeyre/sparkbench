<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Moduł MAX485** zamienia port szeregowy płytki w **RS-485**: jedną skręconą parę przewodów, A i B, która może przenosić bajty na setki metrów, do wielu płytek. Działa w trybie półdupleksu, więc naraz może mówić tylko jeden moduł. Ustaw **DE** (włączenie nadajnika) na HIGH, żeby mówić, i ściągnij **RE** na LOW, żeby słuchać; większość osób łączy DE i RE z jednym pinem płytki, HIGH podczas wysyłania i LOW przez resztę czasu. Zaczekaj, aż bajty wyjdą (`Serial.flush()`), zanim opuścisz DE, bo inaczej koniec wiadomości przepadnie.

**DI** bierze TX płytki, a **RO** oddaje to, co słyszy, do RX płytki. Połącz **A** każdego modułu z A, a **B** z B: jeśli je zamienisz, nic nie przejdzie. Długa magistrala potrzebuje **terminatora 120 Ω** między A i B na każdym końcu. Moduł ma jeden założony; wyłącz **Terminator 120 Ω założony** w każdym module w środku magistrali.

Działa na **5 V**; jego DI bez problemu odczytuje TX płytki 3,3 V. Nadaje się do długich połączeń szeregowych między płytkami, czujników Modbus oraz maszyn w fabrykach i szklarniach.
