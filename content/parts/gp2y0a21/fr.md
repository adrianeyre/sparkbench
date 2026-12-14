<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

Le **GP2Y0A21** est un capteur de distance infrarouge. Une fenêtre émet un faisceau infrarouge ; l'autre voit où tombe la tache réfléchie, et l'angle lui dit à quelle distance se trouve l'objet. Il le transforme en tension sur Vo : environ 0,4 V à 80 cm, qui monte à environ 2,3 V à 10 cm et jusqu'à son maximum d'environ 3,1 V à 7 cm.

La courbe n'est pas une droite : la tension suit à peu près un sur la distance, donc une carte la retransforme en centimètres avec une formule ou une table. Sa plage de mesure va de 10 à 80 cm. À moins d'environ 7 cm, la tension rebaisse, donc un objet très proche est lu comme s'il était plus loin. Garde les objets hors de cette zone, ou monte le capteur un peu en retrait du bord de ton robot.

Il a trois broches, Vo, GND et VCC, et fonctionne avec environ 5 V. Lis Vo avec analogRead. Il convient à la détection d'obstacles pour un robot, au suivi de mur et aux robinets automatiques.
