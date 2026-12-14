<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Ein **TP4056-Modul** lädt eine Li-Ion-Zelle aus 5 V. Verbinde 5 V mit IN+ und IN− und die Zelle mit B+ und B−.

Zuerst lädt es mit einem konstanten Strom, den der Programmierwiderstand festlegt. Erreicht die Zelle 4,2 V, hält es 4,2 V, und der Strom sinkt langsam. Ist der Strom klein, hört es auf. Die rote LED bedeutet Laden, und die blaue LED bedeutet voll.

OUT+ und OUT− sind mit der Zelle verbunden, ein Projekt kann also daraus laufen. Wird die Zelle sehr leer, trennt das Modul OUT− ab, um sie zu schützen. Während eines Starts lädt die Zelle, ihre Spannung steigt also.
