<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **Relais** ist ein Schalter, der von einem Elektromagneten betätigt wird. Dieses hat eine 12-V-Spule: Liegen etwa 12 V an der Spule, zieht es einen Metallarm herüber und der Schalter wechselt.

Es ist ein kleiner Kasten mit zwei Spulenpins und drei Schaltpins: COM (gemeinsam), NO (Schließer) und NC (Öffner). COM ist mit NC verbunden, wenn die Spule aus ist, und mit NO, wenn sie an ist. Die Spule braucht mehr Strom, als ein Chip-Pin liefern kann, steuere sie also über einen Transistor an, mit einer Diode über der Spule, die die Spannungsspitze beim Abschalten abfängt.

Nutze es, damit ein 12-V-Stromkreis eine getrennte, größere Last schalten kann.
