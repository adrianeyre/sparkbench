<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Il **GP2Y0A21** è un sensore di distanza a infrarossi. Una finestra emette un raggio infrarosso; l'altra vede dove cade il punto riflesso, e l'angolo gli dice quanto è lontano l'oggetto. Lo trasforma in una tensione su Vo: circa 0,4 V a 80 cm, che sale a circa 2,3 V a 10 cm e al picco di circa 3,1 V a 7 cm.

La curva non è una retta: la tensione segue più o meno uno diviso la distanza, quindi una scheda la riporta in centimetri con una formula o una tabella. Il suo campo di misura va da 10 a 80 cm. Più vicino di circa 7 cm la tensione scende di nuovo, e così un oggetto molto vicino sembra più lontano. Tieni gli oggetti fuori da quella zona, oppure monta il sensore un po' arretrato rispetto al bordo del tuo robot.

Ha tre pin, Vo, GND e VCC, e funziona a circa 5 V. Leggi Vo con analogRead. Va bene per rilevare ostacoli nei robot, seguire pareti e rubinetti automatici.
