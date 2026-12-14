<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

De **A4988 stepperdriver** is een klein printje dat een bipolaire stappenmotor aanstuurt, zoals de NEMA 17. Elke puls op STEP zet de motor één stap vooruit, en DIR bepaalt de richting.

MS1, MS2 en MS3 kiezen de microstappen: hele, halve, kwart-, achtste- of zestiende stappen, voor een soepelere beweging. Een klein instelknopje bepaalt de stroomlimiet om de motor te beschermen. De logica krijgt stroom op VDD en de motor via VMOT, 8 tot 35 V. De motorvoeding aanzetten zonder de logicavoeding is een fout.

Het is de driver in veel 3D-printers en CNC-machines.
